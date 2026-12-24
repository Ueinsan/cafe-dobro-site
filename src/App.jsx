import { useMemo, useState } from 'react'
import './App.css'
import interiorImage from '../assets/cafe-interior.webp'
import galleryOne from '../assets/cafe-gallery-01.webp'
import galleryTwo from '../assets/cafe-gallery-02.webp'
import galleryThree from '../assets/cafe-gallery-03.webp'
import banquetImage from '../assets/cafe-banquet.webp'
import memorialImage from '../assets/cafe-memorial.webp'
import { MAX_GUESTS, menus as catalogMenus, plans as catalogPlans } from '../shared/catalog.js'
import { getToday } from '../shared/date.js'

const events = [
  ['wedding-ritual', 'Трапеза после венчания', 'Тихий семейный праздник после таинства'],
  ['christening', 'Крестины', 'Семейная трапеза после крещения'],
  ['memorial', 'Поминальная трапеза', 'Спокойная встреча в памятный день'],
  ['wedding', 'Свадебный банкет', 'Праздник для близких людей'],
  ['anniversary', 'Годовщина свадьбы', 'Вечер в кругу семьи'],
  ['birthday', 'День рождения или юбилей', 'Тёплое торжество без суеты'],
  ['name-day', 'Именины', 'Домашний обед для родных'],
  ['family-lunch', 'Семейный обед', 'Встреча за одним столом'],
  ['parish', 'Приходская встреча', 'Общее дело и общая трапеза'],
  ['other', 'Другое событие', 'Расскажите, что вы планируете'],
].map(([id, title, description]) => ({ id, title, description }))

const planDetails = {
  'long-table': { image: galleryTwo, alt: 'Общий стол в зале кафе' },
  'u-shape': { image: banquetImage, alt: 'Праздничная сервировка в кафе' },
  'separate-tables': { image: galleryThree, alt: 'Столы для большой компании' },
}

const menuDetails = {
  banquet: { type: 'Банкетное', image: banquetImage, dishes: ['Салат с сезонными овощами', 'Закуски и домашние соленья', 'Горячее блюдо на выбор', 'Монастырская выпечка и десерт', 'Морс, чай и вода'] },
  fasting: { type: 'Постное', image: galleryOne, dishes: ['Овощные закуски', 'Суп дня', 'Горячее постное блюдо', 'Выпечка без скоромных продуктов', 'Морс, чай и вода'] },
  memorial: { type: 'Поминальное', image: memorialImage, dishes: ['Кутья', 'Салат и холодные закуски', 'Первое блюдо', 'Горячее блюдо с гарниром', 'Чай и выпечка'] },
}

const plans = catalogPlans.map((plan) => ({ ...plan, ...planDetails[plan.id] }))
const menus = catalogMenus.map((menu) => ({ ...menu, ...menuDetails[menu.id] }))
const hallCapacity = Math.max(...plans.map((plan) => plan.max))

const gallery = [
  [interiorImage, 'Зал кафе «Доброты»', 'Интерьер кафе Доброты'],
  [galleryOne, 'Семейный обед в спокойной обстановке', 'Сервировка стола в кафе'],
  [galleryTwo, 'Общий стол для небольшой компании', 'Стол для гостей кафе'],
  [galleryThree, 'Праздничная сервировка', 'Праздничные столы в кафе'],
]

const faqs = [
  ['Как согласовать дату?', 'Оставьте заявку с желаемой датой или позвоните нам. Менеджер проверит свободный зал и предложит удобное время.'],
  ['Можно ли заранее посмотреть зал?', 'Да, предварительный просмотр согласовывается по телефону в часы связи.'],
  ['Есть ли постное меню?', 'Да, мы подготовим постный вариант меню и поможем учесть постные дни.'],
  ['Можно ли принести свой торт?', 'Условия для своего торта лучше уточнить у менеджера при согласовании мероприятия.'],
  ['Как найти вход со стороны монастыря?', 'От ворот пройдите в сторону часовни святого князя Даниила, затем вдоль сквера к кафе. Точный маршрут менеджер подскажет по телефону.'],
]

function App() {
  const [selectedEvent, setSelectedEvent] = useState('')
  const [otherEvent, setOtherEvent] = useState('')
  const [guestCount, setGuestCount] = useState(20)
  const [selectedPlan, setSelectedPlan] = useState('')
  const [selectedMenu, setSelectedMenu] = useState('')
  const [needsHelp, setNeedsHelp] = useState(false)
  const [lightbox, setLightbox] = useState(null)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState('')
  const [savedRequestId, setSavedRequestId] = useState(null)
  const [dateUnknown, setDateUnknown] = useState(true)

  const suitablePlans = useMemo(() => plans.filter((plan) => guestCount >= plan.min && guestCount <= plan.max), [guestCount])
  const activeMenu = menus.find((menu) => menu.id === selectedMenu)
  const activeEvent = events.find((item) => item.id === selectedEvent)
  const menuTotal = activeMenu ? activeMenu.price * guestCount : 0
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const chooseEvent = (id) => {
    setSelectedEvent(id)
    if (id !== 'other') setOtherEvent('')
    window.setTimeout(() => scrollTo('seating'), 50)
  }

  const handleGuestChange = (value) => {
    if (value === '') {
      setGuestCount('')
      setSelectedPlan('')
      return
    }
    const nextValue = Number(value)
    setGuestCount(Number.isFinite(nextValue) && nextValue > 0 ? nextValue : '')
    const selected = plans.find((plan) => plan.id === selectedPlan)
    if (selected && (nextValue < selected.min || nextValue > selected.max)) setSelectedPlan('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setSubmitted(false)
    setSubmissionError('')

    const form = new FormData(event.currentTarget)
    const payload = {
      name: form.get('name'),
      phone: form.get('phone'),
      eventType: activeEvent?.title || '',
      otherEvent,
      guests: Number(guestCount),
      seatingId: selectedPlan,
      menuId: selectedMenu,
      eventDate: dateUnknown ? '' : form.get('date'),
      dateUnknown,
      eventTime: form.get('time'),
      comment: form.get('comment'),
      needsHelp,
      consent: form.get('consent') === 'accepted',
    }

    try {
      const response = await fetch('/api/requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'Не удалось отправить заявку.')
      setSavedRequestId(result.id)
      setSubmitted(true)
    } catch (error) {
      setSubmissionError(error.message || 'Не удалось связаться с локальным сервером. Убедитесь, что запущен `npm run dev`.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="site-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Кафе Доброты, на главную">
          <span className="brand-mark">д</span>
          <span><strong>Доброты</strong><small>кафе при монастыре</small></span>
        </a>
        <nav className="header-nav" aria-label="Основная навигация">
          <a href="#seating">Рассадка</a><a href="#menu">Меню</a><a href="#gallery">Зал</a><a href="#contacts">Контакты</a>
        </nav>
        <a className="header-phone" href="tel:+79253744069">+7 (925) 374-40-69</a>
      </header>

      <main>
        <section className="hero" id="top">
          <div className="hero-photo"><img src={interiorImage} alt="Интерьер кафе Доброты" /></div>
          <div className="hero-copy">
            <p className="eyebrow">Данилов монастырь - Москва</p>
            <h1>Аренда зала кафе «Доброты» при монастыре</h1>
            <p className="hero-text">Здесь можно собраться с близкими после венчания или крещения, провести семейный праздник, поминальную трапезу или приходскую встречу. Укажите, сколько будет гостей, и посмотрите, как можно расставить столы в зале.</p>
            <div className="hero-actions"><button className="button button-dark" type="button" onClick={() => scrollTo('events')}>Подобрать рассадку <span>→</span></button><a className="text-link" href="#menu">Посмотреть меню <span>→</span></a></div>
            <div className="hero-facts"><div><span>Вместимость</span><strong>до {hallCapacity} гостей</strong></div><div><span>Адрес</span><strong>напротив часовни<br />святого князя Даниила</strong></div><div><span>Часы связи</span><strong>ежедневно<br />с 8:00 до 19:00</strong></div></div>
          </div>
        </section>

        <section className="section section-paper" id="events">
          <div className="section-heading"><p className="eyebrow">Сначала выберем повод</p><h2>Для какого события<br />вы выбираете зал?</h2><p>Выберите вариант, чтобы мы показали подходящую рассадку и меню.</p></div>
          <div className="event-grid">{events.map((item, index) => <button className={`event-card ${selectedEvent === item.id ? 'is-selected' : ''}`} type="button" key={item.id} onClick={() => chooseEvent(item.id)}><span className="card-number">{String(index + 1).padStart(2, '0')}</span><span className="event-arrow">→</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
          {selectedEvent === 'other' && <div className="other-event"><label htmlFor="other-event">Что вы планируете?</label><input id="other-event" value={otherEvent} onChange={(event) => setOtherEvent(event.target.value)} placeholder="Например, встречу прихода" /></div>}
        </section>

        <section className="help-band"><div><p className="eyebrow eyebrow-light">Мы рядом на каждом этапе</p><h2>Помощь в организации<br />трапезы при монастыре</h2></div><div className="help-content"><p>«Доброты» - кафе при монастыре. Мы поможем организовать трапезу после венчания или крещения, поминальный обед или приходскую встречу с соблюдением церковных правил и традиций. Подскажем, как учесть постные дни при выборе блюд, обсудим порядок трапезы и подготовим зал к приходу гостей.</p><button className="button button-light" type="button" onClick={() => { setNeedsHelp(true); scrollTo('request') }}>Обсудить трапезу <span>→</span></button></div></section>

        <section className="section section-seating" id="seating">
          <div className="section-heading centered-heading"><p className="eyebrow">Шаг 02</p><h2>Сколько будет гостей?</h2><p>Мы покажем схемы, которые можно подготовить в этом зале.</p></div>
          <div className="guest-picker"><label htmlFor="guest-count">Количество гостей</label><div className="number-input"><input id="guest-count" type="number" min="1" max={MAX_GUESTS} value={guestCount} onChange={(event) => handleGuestChange(event.target.value)} /><span>человек</span></div></div>
          <div className="selection-note">{guestCount ? <>Подходящие варианты для {guestCount} гостей</> : 'Введите количество гостей'}</div>
          <div className="plan-grid">{suitablePlans.map((plan) => <article className={`plan-card ${selectedPlan === plan.id ? 'is-selected' : ''}`} key={plan.id}><button className="image-button" type="button" onClick={() => setLightbox({ image: plan.image, alt: plan.alt, caption: plan.title })}><img src={plan.image} alt={plan.alt} /><span>Увеличить фото</span></button><div className="plan-card-body"><div><h3>{plan.title}</h3><p>от {plan.min} до {plan.max} гостей</p></div><button className="small-button" type="button" onClick={() => { setSelectedPlan(plan.id); scrollTo('menu') }}>{selectedPlan === plan.id ? 'Выбрано' : 'Выбрать'}</button></div></article>)}</div>
          {!suitablePlans.length && guestCount && <div className="empty-state"><strong>Для такого количества гостей схем пока нет</strong><p>Оставьте заявку, и менеджер предложит подходящую рассадку.</p><button className="button button-dark" type="button" onClick={() => scrollTo('request')}>Обсудить рассадку с менеджером</button></div>}
        </section>

        <section className="section menu-section" id="menu">
          <div className="menu-intro"><p className="eyebrow">Шаг 03 - Меню</p><h2>Трапеза, собранная<br />с заботой</h2><p>Выберите вариант меню - предварительная стоимость обновится автоматически.</p><div className="menu-total"><span>Предварительная стоимость меню</span><strong>{activeMenu ? `${menuTotal.toLocaleString('ru-RU')} руб.` : 'Выберите меню'}</strong>{activeMenu && <small>{activeMenu.price.toLocaleString('ru-RU')} руб. x {guestCount} гостей</small>}</div></div>
          <div className="menu-list"><div className="menu-options" role="radiogroup" aria-label="Выберите один вариант меню">{menus.map((menu) => {
            const isSelected = selectedMenu === menu.id

            return <article className={`menu-card ${isSelected ? 'is-selected' : ''}`} key={menu.id}>
              <div className="menu-card-image"><img src={menu.image} alt={menu.title} /><span>{menu.type}</span></div>
              <div className="menu-card-content">
                <div className="menu-card-top"><div><h3>{menu.title}</h3><p className="menu-price">{menu.price.toLocaleString('ru-RU')} руб. <span>на человека</span></p></div>
                  <button className={`select-control ${isSelected ? 'is-selected' : ''}`} type="button" role="radio" onClick={() => setSelectedMenu(menu.id)} aria-checked={isSelected} aria-label={`${isSelected ? 'Выбрано' : 'Выбрать'}: ${menu.title}`}>
                    <span className="select-control-mark" aria-hidden="true">{isSelected ? '✓' : ''}</span>{isSelected ? 'Выбрано' : 'Выбрать'}
                  </button>
                </div>
                <ul>{menu.dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
              </div>
            </article>
          })}</div><button className="manager-option" type="button" onClick={() => { setSelectedMenu(''); scrollTo('request') }}><span>Не знаете, что выбрать?</span><strong>Обсудить меню с менеджером →</strong></button></div>
        </section>

        <section className="section gallery-section" id="gallery"><div className="section-heading"><p className="eyebrow">Зал в деталях</p><h2>Место, которое<br />запоминается</h2><p>Посмотрите, как выглядит кафе в обычный день и во время семейного праздника.</p></div><div className="gallery-grid">{gallery.map(([image, caption, alt], index) => <button type="button" className={`gallery-item gallery-item-${index + 1}`} key={caption} onClick={() => setLightbox({ image, caption, alt })}><img src={image} alt={alt} /><span>{caption}</span></button>)}</div></section>

        <section className="details-band"><div className="details-main"><p className="eyebrow">Условия аренды</p><h2>Всё необходимое<br />для спокойного вечера</h2><div className="details-columns"><div><span>Вместимость</span><strong>до {hallCapacity} гостей</strong></div><div><span>Продолжительность</span><strong>уточняется<br />при бронировании</strong></div><div><span>В стоимость входит</span><strong>зал, сервировка,<br />уборка после события</strong></div><div><span>Предоплата</span><strong>уточняется<br />с менеджером</strong></div></div><p className="terms-note">Фактические условия и вместимость необходимо подтвердить у кафе перед бронированием.</p></div><div className="equipment"><p className="eyebrow">В зале есть</p><ul><li>Гардероб</li><li>Детские стулья</li><li>Доступ с коляской</li><li>Звуковое оборудование</li><li>Экран для презентаций</li><li>Парковка поблизости</li></ul></div></section>

        <section className="section request-section" id="request">
          <div className="request-heading"><p className="eyebrow">Последний шаг</p><h2>Оставьте заявку,<br />а остальное мы уточним</h2><p>Расскажите о планах — менеджер свяжется с вами, проверит дату и поможет собрать трапезу.</p></div>
          <form className="request-form" onSubmit={handleSubmit}>
            <div className="summary-box">
              <div><span>Событие</span><strong>{activeEvent?.title || 'Не выбрано'}</strong></div><button type="button" onClick={() => scrollTo('events')}>Изменить</button>
              <div><span>Гости</span><strong>{guestCount || '-'} человек</strong></div><button type="button" onClick={() => scrollTo('seating')}>Изменить</button>
              <div><span>Рассадка</span><strong>{plans.find((plan) => plan.id === selectedPlan)?.title || 'Обсудить с менеджером'}</strong></div><button type="button" onClick={() => scrollTo('seating')}>Изменить</button>
              <div><span>Меню</span><strong>{activeMenu?.title || 'Обсудить с менеджером'}</strong></div><button type="button" onClick={() => scrollTo('menu')}>Изменить</button>
            </div>
            <div className="form-grid">
              <label>Ваше имя<input required name="name" placeholder="Как к вам обращаться" /></label>
              <label>Телефон<input required name="phone" type="tel" placeholder="+7 (___) ___-__-__" /></label>
              <label className="date-field">Дата мероприятия{!dateUnknown && <input required name="date" type="date" min={getToday()} />}{dateUnknown && <span className="date-placeholder">Дата пока не определена</span>}<span className="checkbox-line"><input type="checkbox" checked={dateUnknown} onChange={(event) => setDateUnknown(event.target.checked)} /> Дата пока не определена</span></label>
              <label>Желаемое время<input name="time" type="time" /></label>
              <label className="wide-field">Комментарий<textarea name="comment" rows="4" placeholder="Расскажите о пожеланиях к трапезе"></textarea></label>
            </div>
            <label className="help-check"><input type="checkbox" checked={needsHelp} onChange={(event) => setNeedsHelp(event.target.checked)} /> Нужна помощь в организации трапезы по церковным традициям</label>
            <label className="consent"><input required name="consent" value="accepted" type="checkbox" /> Согласен на обработку персональных данных в соответствии с <a href="#privacy">политикой сайта</a></label>
            <button className="button button-dark submit-button" type="submit" disabled={submitting}>{submitting ? 'Сохраняем заявку...' : 'Отправить заявку'}</button>
            {submissionError && <div className="error-message" role="alert">{submissionError}</div>}
            {submitted && <div className="success-message" role="status">Спасибо! Мы получили вашу заявку. Менеджер свяжется с вами, уточнит детали и проверит, свободен ли зал на выбранную дату.<br /><span>Заявка №{savedRequestId} сохранена в локальной базе данных.</span></div>}
          </form>
        </section>

        <section className="faq-contact" id="contacts"><div className="faq"><p className="eyebrow">Ответы на вопросы</p><h2>Часто спрашивают</h2>{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div><div className="contact-panel"><p className="eyebrow">Будем на связи</p><h2>Приезжайте<br />в гости</h2><a className="contact-phone" href="tel:+79253744069">+7 (925) 374-40-69</a><p>Ежедневно с 8:00 до 19:00</p><address>Москва, Даниловский вал,<br />напротив часовни святого князя Даниила</address><a className="map-link" href="https://yandex.ru/maps/?text=Кафе%20Доброты%20Даниловский%20монастырь" target="_blank" rel="noreferrer">Открыть на карте →</a><div className="route-note"><strong>Как найти вход</strong><span>От ворот монастыря пройдите к часовне, затем вдоль сквера до кафе. Если сомневаетесь, позвоните нам.</span></div></div></section>
      </main>
      <footer className="site-footer"><a className="brand" href="#top"><span className="brand-mark">д</span><span><strong>Доброты</strong><small>кафе при монастыре</small></span></a><span>Место для семейных встреч</span><a href="tel:+79253744069">+7 (925) 374-40-69</a></footer>
      {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label="Просмотр фотографии" onClick={() => setLightbox(null)}><button type="button" className="lightbox-close" aria-label="Закрыть" onClick={() => setLightbox(null)}>Закрыть</button><img src={lightbox.image} alt={lightbox.alt || lightbox.title} onClick={(event) => event.stopPropagation()} /><p>{lightbox.caption || lightbox.title}</p></div>}
    </div>
  )
}

export default App
