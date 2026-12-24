import { MAX_GUESTS, menus, plans } from '../../shared/catalog.js'
import { cleanText, isValidEventDate } from '../validation.js'

export function registerRequestRoutes(app, { db, insertRequest, requireAdmin }) {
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
}
