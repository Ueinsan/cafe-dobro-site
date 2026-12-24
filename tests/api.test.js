import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtemp, rm } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverPath = join(dirname(fileURLToPath(import.meta.url)), '..', 'server.js')
const password = 'test-password'
const nextYear = new Date().getFullYear() + 1

let tempDir
let mainServer

// Правильная заявка. В каждом тесте меняем только нужные поля.
const validRequest = {
  name: 'Тестовый Гость',
  phone: '+7 900 000-00-00',
  eventType: 'Семейный обед',
  otherEvent: '',
  guests: 20,
  seatingId: '',
  menuId: '',
  eventDate: '',
  dateUnknown: true,
  eventTime: '',
  comment: '',
  needsHelp: false,
  consent: true,
}

function isPortFree(port) {
  return new Promise((resolve) => {
    const probe = createServer()
    probe.once('error', () => resolve(false))
    probe.listen(port, '127.0.0.1', () => probe.close(() => resolve(true)))
  })
}

async function findFreePort() {
  for (let port = 3921; port <= 3939; port += 1) {
    if (await isPortFree(port)) return port
  }
  throw new Error('Нет свободного порта для тестов')
}

async function startServer(databaseName, adminPassword, { localDemo = false, production = false } = {}) {
  const port = await findFreePort()
  const env = { ...process.env, API_PORT: String(port), DATABASE_PATH: join(tempDir, databaseName) }
  delete env.ADMIN_PASSWORD
  if (adminPassword !== undefined) env.ADMIN_PASSWORD = adminPassword

  if (production) env.NODE_ENV = 'production'
  else delete env.NODE_ENV
  const args = localDemo ? [serverPath, '--local-demo'] : [serverPath]
  const child = spawn(process.execPath, args, { env, stdio: 'ignore' })
  const url = `http://127.0.0.1:${port}`

  for (let attempt = 0; attempt < 100; attempt += 1) {
    if (child.exitCode !== null) break
    try {
      const response = await fetch(`${url}/api/health`)
      if (response.ok) return { child, url }
    } catch {
      // Сервер ещё запускается, пробуем снова.
    }
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  child.kill()
  throw new Error('Сервер не запустился')
}

function stopServer(server) {
  if (server.child.exitCode !== null) return Promise.resolve()
  return new Promise((resolve) => {
    server.child.once('exit', resolve)
    server.child.kill()
  })
}

function sendRequest(changes, server = mainServer) {
  return fetch(`${server.url}/api/requests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...validRequest, ...changes }),
  })
}

function authHeader(user, userPassword) {
  return { Authorization: `Basic ${Buffer.from(`${user}:${userPassword}`).toString('base64')}` }
}

async function readRequests(server = mainServer) {
  const response = await fetch(`${server.url}/api/requests`, { headers: authHeader('admin', password) })
  assert.equal(response.status, 200)
  const result = await response.json()
  return result.requests
}

// Заявка принята, в базе появилась одна запись. Возвращает эту запись.
async function checkAccepted(changes) {
  const countBefore = (await readRequests()).length
  const response = await sendRequest(changes)
  const result = await response.json()
  assert.equal(response.status, 201, result.error)
  assert.ok(result.message)

  const requests = await readRequests()
  assert.equal(requests.length, countBefore + 1)
  return requests.find((request) => request.id === result.id)
}

// Заявка отклонена с понятной ошибкой, в базу ничего не добавилось.
async function checkRejected(changes) {
  const countBefore = (await readRequests()).length
  const response = await sendRequest(changes)
  const result = await response.json()
  assert.equal(response.status, 400, `Ожидалась ошибка для ${JSON.stringify(changes)}`)
  assert.equal(typeof result.error, 'string')
  assert.ok(result.error.length > 0)
  assert.equal((await readRequests()).length, countBefore)
}

before(async () => {
  tempDir = await mkdtemp(join(tmpdir(), 'cafe-test-'))
  mainServer = await startServer('main.sqlite', password)
})

after(async () => {
  if (mainServer) await stopServer(mainServer)
  await rm(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

// Стоимость меню

test('1 гость и банкетное меню: 3200 руб.', async () => {
  const saved = await checkAccepted({ guests: 1, menuId: 'banquet' })
  assert.equal(saved.menu_total, 3200)
})

test('20 гостей и постное меню: 44000 руб.', async () => {
  const saved = await checkAccepted({ guests: 20, menuId: 'fasting' })
  assert.equal(saved.menu_total, 44000)
})

test('300 гостей и поминальное меню: 570000 руб.', async () => {
  const saved = await checkAccepted({ guests: 300, menuId: 'memorial' })
  assert.equal(saved.menu_total, 570000)
})

test('10 гостей без меню: стоимость 0', async () => {
  const saved = await checkAccepted({ guests: 10, menuId: '' })
  assert.equal(saved.menu_total, 0)
})

test('Сумма от клиента не учитывается', async () => {
  const saved = await checkAccepted({ guests: 10, menuId: 'banquet', menu_total: 1, menuTotal: 1, total: 1, price: 1 })
  assert.equal(saved.menu_total, 32000)
})

// Проверка полей

test('Количество гостей 0, 301 и 2.5 отклоняется', async () => {
  for (const guests of [0, 301, 2.5]) await checkRejected({ guests })
})

test('Количество гостей должно быть числом', async () => {
  for (const guests of [true, '10', null, [10]]) await checkRejected({ guests })
})

test('Телефон из 9 цифр отклоняется', async () => {
  await checkRejected({ phone: '900000000' })
})

test('Телефон: 10 и 15 цифр подходят, 16 цифр и буквы нет', async () => {
  await checkAccepted({ phone: '9000000000' })
  await checkAccepted({ phone: '900000000000000' })
  await checkRejected({ phone: '9000000000000000' })
  await checkRejected({ phone: 'телефон' })
})

test('Пустое имя отклоняется', async () => {
  await checkRejected({ name: '' })
  await checkRejected({ name: '   ' })
})

test('Без согласия на обработку данных заявка отклоняется', async () => {
  for (const consent of [false, undefined, 'true']) await checkRejected({ consent })
})

test('Неизвестное меню отклоняется', async () => {
  await checkRejected({ menuId: 'pizza' })
})

test('Служебные имена объектов не принимаются как меню и рассадка', async () => {
  for (const id of ['constructor', 'toString', '__proto__']) {
    await checkRejected({ menuId: id })
    await checkRejected({ seatingId: id })
  }
})

// Рассадка

const planLimits = [
  { seatingId: 'long-table', title: 'Один общий стол', min: 12, max: 20 },
  { seatingId: 'u-shape', title: 'П-образная расстановка', min: 18, max: 32 },
  { seatingId: 'separate-tables', title: 'Несколько отдельных столов', min: 30, max: 44 },
]

for (const { seatingId, title, min, max } of planLimits) {
  test(`${title}: принимается от ${min} до ${max} гостей`, async () => {
    for (const guests of [min, max]) {
      const saved = await checkAccepted({ seatingId, guests })
      assert.equal(saved.seating, title)
      assert.equal(saved.guests, guests)
    }
    await checkRejected({ seatingId, guests: min - 1 })
    await checkRejected({ seatingId, guests: max + 1 })
  })
}

test('Неизвестная рассадка отклоняется', async () => {
  await checkRejected({ seatingId: 'round-table' })
})

// Дата

test('Дата в будущем сохраняется', async () => {
  const saved = await checkAccepted({ dateUnknown: false, eventDate: `${nextYear}-06-15` })
  assert.equal(saved.event_date, `${nextYear}-06-15`)
})

test('Прошедшая дата отклоняется', async () => {
  await checkRejected({ dateUnknown: false, eventDate: '2020-01-01' })
})

test('Несуществующая дата отклоняется', async () => {
  for (const eventDate of [`${nextYear}-02-30`, `${nextYear}-13-01`, 'завтра']) {
    await checkRejected({ dateUnknown: false, eventDate })
  }
})

test('Если дата пока не определена, она не проверяется', async () => {
  const saved = await checkAccepted({ dateUnknown: true, eventDate: '' })
  assert.equal(saved.date_unknown, 1)
})

// Доступ к списку заявок

test('Список заявок и страница /admin без пароля закрыты', async () => {
  for (const path of ['/api/requests', '/admin']) {
    const noPassword = await fetch(`${mainServer.url}${path}`)
    assert.equal(noPassword.status, 401)
    assert.match(noPassword.headers.get('www-authenticate') ?? '', /^Basic/i)

    const wrongPassword = await fetch(`${mainServer.url}${path}`, { headers: authHeader('admin', 'wrong') })
    assert.equal(wrongPassword.status, 401)

    const wrongUser = await fetch(`${mainServer.url}${path}`, { headers: authHeader('guest', password) })
    assert.equal(wrongUser.status, 401)
  }
})

test('С правильным паролем список заявок открывается', async () => {
  const response = await fetch(`${mainServer.url}/api/requests`, { headers: authHeader('admin', password) })
  assert.equal(response.status, 200)
  assert.ok(Array.isArray((await response.json()).requests))
})

test('Проверка состояния сервера доступна без пароля', async () => {
  const response = await fetch(`${mainServer.url}/api/health`)
  assert.equal(response.status, 200)
})

test('Если пароль администратора не задан, сервер отвечает 503', async () => {
  const server = await startServer('no-password.sqlite')
  try {
    for (const path of ['/api/requests', '/admin']) {
      const response = await fetch(`${server.url}${path}`, { headers: authHeader('admin', password) })
      assert.equal(response.status, 503)
    }
  } finally {
    await stopServer(server)
  }
})

test('Локальный демонстрационный режим открывает список заявок без пароля', async () => {
  const server = await startServer('local-demo.sqlite', undefined, { localDemo: true })
  try {
    const response = await fetch(`${server.url}/api/requests`)
    assert.equal(response.status, 200)
    assert.ok(Array.isArray((await response.json()).requests))
    // An absent frontend build may return 404, but must not require authentication.
    const admin = await fetch(`${server.url}/admin`)
    assert.notEqual(admin.status, 401)
    assert.notEqual(admin.status, 503)
    assert.equal(admin.headers.get('www-authenticate'), null)
  } finally {
    await stopServer(server)
  }
})

test('В production демонстрационный флаг не отключает защиту', async () => {
  const server = await startServer('production-demo.sqlite', password, { localDemo: true, production: true })
  try {
    for (const path of ['/api/requests', '/admin']) {
      assert.equal((await fetch(`${server.url}${path}`)).status, 401)
    }
    assert.equal((await fetch(`${server.url}/api/requests`, { headers: authHeader('admin', password) })).status, 200)
  } finally {
    await stopServer(server)
  }
})

// База данных

test('Заявка сохраняется после перезапуска сервера', async () => {
  let server = await startServer('restart.sqlite', password)
  try {
    const response = await sendRequest({ name: 'Гость После Перезапуска', guests: 20, menuId: 'fasting' }, server)
    assert.equal(response.status, 201)
    const { id } = await response.json()

    await stopServer(server)
    server = await startServer('restart.sqlite', password)

    const saved = (await readRequests(server)).find((request) => request.id === id)
    assert.equal(saved.name, 'Гость После Перезапуска')
    assert.equal(saved.menu_total, 44000)
  } finally {
    await stopServer(server)
  }
})
