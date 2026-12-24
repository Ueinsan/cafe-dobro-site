import { MAX_GUESTS } from '../../shared/catalog.js'

export default function SeatingSection({ guestCount, suitablePlans, selectedPlan, onGuestChange, onSelectPlan, onOpenImage, onChoosePlan, onDiscuss }) {
  return (
    <section className="section section-seating" id="seating">
      <div className="section-heading centered-heading"><p className="eyebrow">Шаг 02</p><h2>Сколько будет гостей?</h2><p>Мы покажем схемы, которые можно подготовить в этом зале.</p></div>
      <div className="guest-picker"><label htmlFor="guest-count">Количество гостей</label><div className="number-input"><input id="guest-count" type="number" min="1" max={MAX_GUESTS} value={guestCount} onChange={(event) => onGuestChange(event.target.value)} /><span>человек</span></div></div>
      <div className="selection-note">{guestCount ? <>Подходящие варианты для {guestCount} гостей</> : 'Введите количество гостей'}</div>
      <div className="plan-grid">{suitablePlans.map((plan) => <article className={`plan-card ${selectedPlan === plan.id ? 'is-selected' : ''}`} key={plan.id}><button className="image-button" type="button" onClick={() => onOpenImage({ image: plan.image, alt: plan.alt, caption: plan.title })}><img src={plan.image} alt={plan.alt} /><span>Увеличить фото</span></button><div className="plan-card-body"><div><h3>{plan.title}</h3><p>от {plan.min} до {plan.max} гостей</p></div><button className="small-button" type="button" onClick={() => { onSelectPlan(plan.id); onChoosePlan() }}>{selectedPlan === plan.id ? 'Выбрано' : 'Выбрать'}</button></div></article>)}</div>
      {!suitablePlans.length && guestCount && <div className="empty-state"><strong>Для такого количества гостей схем пока нет</strong><p>Оставьте заявку, и менеджер предложит подходящую рассадку.</p><button className="button button-dark" type="button" onClick={onDiscuss}>Обсудить рассадку с менеджером</button></div>}
    </section>
  )
}
