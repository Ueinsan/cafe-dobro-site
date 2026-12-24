import express from 'express'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequestDatabase } from './server/database.js'
import { createAdminMiddleware } from './server/auth.js'
import { registerRequestRoutes } from './server/routes/requests.js'

const projectDir = dirname(fileURLToPath(import.meta.url))
const dataDir = join(projectDir, 'data')
const databasePath = process.env.DATABASE_PATH || join(dataDir, 'cafe-requests.sqlite')
const port = Number(process.env.API_PORT) || 3001
const adminPassword = process.env.ADMIN_PASSWORD

const { db, insertRequest } = createRequestDatabase(databasePath)
// Explicit opt-in for the loopback-only demo started by npm run dev.
// Production mode must never allow the passwordless demo.
const localDemo = process.argv.includes('--local-demo') && process.env.NODE_ENV !== 'production'
const requireAdmin = localDemo ? (_req, _res, next) => next() : createAdminMiddleware(adminPassword)
const app = express()

app.disable('x-powered-by')
app.use('/admin', requireAdmin)
app.use(express.json({ limit: '32kb' }))
app.use(express.static(join(projectDir, 'dist')))

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite', file: 'data/cafe-requests.sqlite' })
})

registerRequestRoutes(app, { db, insertRequest, requireAdmin })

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
