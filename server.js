import express from 'express'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const projectDir = dirname(fileURLToPath(import.meta.url))
const dataDir = join(projectDir, 'data')
const databasePath = process.env.DATABASE_PATH || join(dataDir, 'cafe-requests.sqlite')
const port = Number(process.env.API_PORT) || 3001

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
app.use(express.json({ limit: '32kb' }))
app.use(express.static(join(projectDir, 'dist')))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite', file: 'data/cafe-requests.sqlite' })
})

app.post('/api/requests', (req, res) => {
  const body = req.body ?? {}
  const name = cleanText(body.name, 120)
  const phone = cleanText(body.phone, 40)
  const guests = Number(body.guests)
  const normalizedPhone = phone.replace(/[\s().-]/g, '')

  if (!name || !/^\+?\d{10,15}$/.test(normalizedPhone) || !Number.isInteger(guests) || guests < 1 || guests > 300) {
    return res.status(400).json({ error: 'Проверьте имя, телефон и количество гостей.' })
  }
  if (body.consent !== true) {
    return res.status(400).json({ error: 'Нужно согласиться на обработку персональных данных.' })
  }

  const availableMenus = {
    banquet: { title: 'Банкетное меню', price: 3200 },
    fasting: { title: 'Постное меню', price: 2200 },
    memorial: { title: 'Поминальное меню', price: 1900 },
  }
  const selectedMenu = body.menuId ? availableMenus[body.menuId] : null
  if (body.menuId && !selectedMenu) return res.status(400).json({ error: 'Выбран неизвестный вариант меню.' })
  const menuPrice = selectedMenu?.price ?? null

  try {
    const result = insertRequest.run({
      name,
      phone,
      event_type: cleanText(body.eventType, 120) || 'Не выбрано',
      other_event: cleanText(body.otherEvent, 200),
      guests,
      seating: cleanText(body.seating, 120),
      menu: selectedMenu?.title || '',
      menu_price_per_guest: menuPrice,
      menu_total: menuPrice ? menuPrice * guests : 0,
      event_date: cleanText(body.eventDate, 20),
      date_unknown: body.dateUnknown === true ? 1 : 0,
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

app.get('/api/requests', (_req, res) => {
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
