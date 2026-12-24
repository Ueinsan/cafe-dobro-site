import express from 'express'
import { createHash, timingSafeEqual } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'
import { MAX_GUESTS, menus, plans } from './shared/catalog.js'
import { getToday } from './shared/date.js'

const projectDir = dirname(fileURLToPath(import.meta.url))
const dataDir = join(projectDir, 'data')
const databasePath = process.env.DATABASE_PATH || join(dataDir, 'cafe-requests.sqlite')
const port = Number(process.env.API_PORT) || 3001
const adminPassword = process.env.ADMIN_PASSWORD

mkdirSync(dirname(databasePath), { recursive: true })

const db = new DatabaseSync(databasePath)
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;
  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    event_type TEXT NOT NULL,
    other_event TEXT,
    guests INTEGER NOT NULL,
    seating TEXT,
    menu TEXT,
    menu_price_per_guest INTEGER,
    menu_total INTEGER NOT NULL DEFAULT 0,
    event_date TEXT,
    date_unknown INTEGER NOT NULL DEFAULT 0,
    event_time TEXT,
    comment TEXT,
    needs_help INTEGER NOT NULL DEFAULT 0,
    consent INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`)

const insertRequest = db.prepare(`
  INSERT INTO requests (
    name, phone, event_type, other_event, guests, seating, menu,
    menu_price_per_guest, menu_total, event_date, date_unknown, event_time,
    comment, needs_help, consent
  ) VALUES (
    @name, @phone, @event_type, @other_event, @guests, @seating, @menu,
    @menu_price_per_guest, @menu_total, @event_date, @date_unknown, @event_time,
    @comment, @needs_help, @consent
  )
`)

const app = express()
app.disable('x-powered-by')
app.use('/admin', requireAdmin)
app.use(express.json({ limit: '32kb' }))
app.use(express.static(join(projectDir, 'dist')))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite', file: 'data/cafe-requests.sqlite' })
})

app.post('/api/requests', (req, res) => {
  const body = req.body ?? {}
  const name = cleanText(body.name, 120)
  const phone = cleanText(body.phone, 40)
  const { guests, menuId = '', seatingId = '' } = body
  const normalizedPhone = phone.replace(/[\s().-]/g, '')

  if (!name || !/^\+?\d{10,15}$/.test(normalizedPhone) || !Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS) {
    return res.status(400).json({ error: 'Проверьте имя, телефон и количество гостей.' })
  }
  if (body.consent !== true) {
    return res.status(400).json({ error: 'Нужно согласиться на обработку персональных данных.' })
  }

  const selectedMenu = menus.find((menu) => menu.id === menuId)
  if (menuId !== '' && !selectedMenu) {
    return res.status(400).json({ error: 'Выбран неизвестный вариант меню.' })
  }
  const selectedPlan = plans.find((plan) => plan.id === seatingId)
  if (seatingId !== '' && !selectedPlan) {
    return res.status(400).json({ error: 'Выбран неизвестный вариант рассадки.' })
  }
  if (selectedPlan && (guests < selectedPlan.min || guests > selectedPlan.max)) {
    return res.status(400).json({ error: 'Выбранная рассадка не подходит для указанного количества гостей.' })
  }

  const dateUnknown = body.dateUnknown === true
  const eventDate = dateUnknown ? '' : body.eventDate ?? ''
  if (eventDate !== '' && !isValidEventDate(eventDate)) {
    return res.status(400).json({ error: 'Проверьте дату мероприятия.' })
  }

  const menuPrice = selectedMenu?.price ?? null

  try {
    const result = insertRequest.run({
      name,
      phone,
      event_type: cleanText(body.eventType, 120) || 'Не выбрано',
      other_event: cleanText(body.otherEvent, 200),
      guests,
      seating: selectedPlan?.title || '',
      menu: selectedMenu?.title || '',
      menu_price_per_guest: menuPrice,
      menu_total: menuPrice ? menuPrice * guests : 0,
      event_date: eventDate,
      date_unknown: dateUnknown ? 1 : 0,
      event_time: cleanText(body.eventTime, 10),
      comment: cleanText(body.comment, 2000),
      needs_help: body.needsHelp === true ? 1 : 0,
      consent: 1,
    })

    res.status(201).json({ id: Number(result.lastInsertRowid), message: 'Заявка сохранена в локальной базе данных.' })
  } catch (error) {
    console.error('Failed to save request:', error)
    res.status(500).json({ error: 'Не удалось сохранить заявку. Проверьте, что база данных доступна для записи.' })
  }
})

app.get('/api/requests', requireAdmin, (_req, res) => {
  try {
    const requests = db.prepare('SELECT * FROM requests ORDER BY id DESC').all()
    res.json({ requests })
  } catch (error) {
    console.error('Failed to read requests:', error)
    res.status(500).json({ error: 'Не удалось прочитать список заявок.' })
  }
})

app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next()
  res.sendFile(join(projectDir, 'dist', 'index.html'), (error) => {
    if (error) next()
  })
})

app.use((error, _req, res, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return res.status(400).json({ error: 'Некорректный формат данных запроса.' })
  }
  console.error(error)
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' })
})

function cleanText(value, maxLength) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function isValidEventDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Сравнение отсекает несуществующие даты, например 31 февраля
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) return false
  return value >= getToday()
}

function requireAdmin(req, res, next) {
  if (!adminPassword) {
    return res.status(503).json({ error: 'Доступ к заявкам не настроен: задайте переменную окружения ADMIN_PASSWORD.' })
  }

  const encoded = (req.headers.authorization ?? '').replace(/^Basic /i, '')
  const credentials = Buffer.from(encoded, 'base64').toString('utf8')
  if (!timingSafeEqual(hash(credentials), hash(`admin:${adminPassword}`))) {
    res.set('WWW-Authenticate', 'Basic realm="Cafe requests", charset="UTF-8"')
    return res.status(401).json({ error: 'Неверный логин или пароль администратора.' })
  }
  next()
}

function hash(value) {
  return createHash('sha256').update(value).digest()
}

const server = app.listen(port, '127.0.0.1', () => {
  console.log(`API запущен: http://127.0.0.1:${port}`)
  console.log(`Файл базы данных: ${databasePath}`)
})

function shutdown() {
  server.close(() => {
    db.close()
    process.exit(0)
  })
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
