import { createHash, timingSafeEqual } from 'node:crypto'

export function createAdminMiddleware(adminPassword) {
  return function requireAdmin(req, res, next) {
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
}

function hash(value) {
  return createHash('sha256').update(value).digest()
}
