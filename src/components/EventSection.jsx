export default function EventSection({ events, selectedEvent, otherEvent, onChooseEvent, onOtherEventChange }) {
  return (
    <section className="section section-paper" id="events">
      <div className="section-heading"><p className="eyebrow">Сначала выберем повод</p><h2>Для какого события<br />вы выбираете зал?</h2><p>Выберите вариант, чтобы мы показали подходящую рассадку и меню.</p></div>
      <div className="event-grid">{events.map((item, index) => <button className={`event-card ${selectedEvent === item.id ? 'is-selected' : ''}`} type="button" key={item.id} onClick={() => onChooseEvent(item.id)}><span className="card-number">{String(index + 1).padStart(2, '0')}</span><span className="event-arrow">→</span><strong>{item.title}</strong><small>{item.description}</small></button>)}</div>
      {selectedEvent === 'other' && <div className="other-event"><label htmlFor="other-event">Что вы планируете?</label><input id="other-event" value={otherEvent} onChange={(event) => onOtherEventChange(event.target.value)} placeholder="Например, встречу прихода" /></div>}
    </section>
  )
}
