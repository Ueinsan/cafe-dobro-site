import { useCallback, useEffect, useState } from 'react'
import './Admin.css'

const errorHints = {
  401: 'Нажмите «Обновить список» и введите логин admin и пароль из переменной ADMIN_PASSWORD.',
  503: 'Остановите сервер, задайте пароль в переменной ADMIN_PASSWORD и запустите сервер снова.',
}

function formatDate(value) {
  if (!value) return '—'
  const date = new Date(`${value.replace(' ', 'T')}Z`)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('ru-RU')
}

function Admin() {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [errorHint, setErrorHint] = useState('')

  const loadRequests = useCallback(async () => {
    setLoading(true)
    setError('')
    setErrorHint('')
    try {
      const response = await fetch('/api/requests')
      const result = await response.json()
      setErrorHint(errorHints[response.status] || '')
      if (!response.ok) throw new Error(result.error || 'Не удалось загрузить заявки.')
      setRequests(result.requests)
    } catch (loadError) {
      setError(loadError.message || 'Не удалось связаться с локальным сервером.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadRequests, 0)
    return () => window.clearTimeout(timer)
  }, [loadRequests])

  return (
    <main className="admin-page">
      <header className="admin-header">
        <a className="admin-brand" href="/" aria-label="Вернуться на сайт кафе">
          <span className="admin-brand-mark">д</span>
          <span><strong>Доброты</strong><small>локальная панель заявок</small></span>
        </a>
        <a className="admin-back" href="/">Открыть сайт</a>
      </header>

      <section className="admin-content">
        <div className="admin-title-row">
          <div><p className="admin-eyebrow">Сервер и база данных</p><h1>Заявки на аренду зала</h1><p className="admin-description">Данные загружаются из локальной SQLite-базы проекта.</p></div>
          <button className="admin-refresh" type="button" onClick={loadRequests} disabled={loading}>{loading ? 'Обновляем...' : 'Обновить список'}</button>
        </div>

        {!error && <div className="admin-status"><span className="admin-status-dot" /> Backend подключён <span className="admin-status-divider">|</span> SQLite: <code>data/cafe-requests.sqlite</code><span className="admin-request-count">Заявок: {requests.length}</span></div>}

        {error && <div className="admin-error" role="alert"><strong>Не удалось получить заявки.</strong><p>{error}</p><span>{errorHint || <>Запустите из папки проекта команду <code>npm run dev</code>, чтобы поднять сайт и API.</>}</span></div>}
        {loading && !error && <div className="admin-empty">Загружаем заявки...</div>}
        {!loading && !error && requests.length === 0 && <div className="admin-empty"><strong>Заявок пока нет</strong><p>Отправьте тестовую заявку с главной страницы — она появится здесь и сохранится в SQLite-файле.</p><a href="/#request">Перейти к форме заявки</a></div>}

        {!loading && !error && requests.length > 0 && <div className="request-table-wrap"><table className="request-table"><thead><tr><th>Заявка</th><th>Контакты</th><th>Событие и гости</th><th>Выбор</th><th>Дата и комментарий</th><th>Получена</th></tr></thead><tbody>{requests.map((request) => <tr key={request.id}>
          <td><strong>№{request.id}</strong><span>{request.needs_help ? 'Нужна помощь' : 'Обычная заявка'}</span></td>
          <td><strong>{request.name}</strong><a href={`tel:${request.phone}`}>{request.phone}</a></td>
          <td><strong>{request.event_type}{request.other_event ? `: ${request.other_event}` : ''}</strong><span>{request.guests} гостей</span></td>
          <td><strong>{request.seating || 'Рассадка не выбрана'}</strong><span>{request.menu || 'Меню обсудить'}{request.menu_total ? ` · ${Number(request.menu_total).toLocaleString('ru-RU')} руб.` : ''}</span></td>
          <td><strong>{request.date_unknown ? 'Дата не определена' : request.event_date || 'Дата не указана'}{request.event_time ? `, ${request.event_time}` : ''}</strong><span>{request.comment || 'Без комментария'}</span></td>
          <td>{formatDate(request.created_at)}</td>
        </tr>)}</tbody></table></div>}
        <p className="admin-footnote">Демонстрационный локальный режим: список доступен на этом компьютере при работающем сервере. Данные базы хранятся в папке <code>data</code> проекта.</p>
      </section>
    </main>
  )
}

export default Admin
