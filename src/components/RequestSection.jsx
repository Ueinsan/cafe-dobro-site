import { getToday } from '../../shared/date.js'

export default function RequestSection({
  activeEvent,
  activeMenu,
  dateUnknown,
  guestCount,
  handleSubmit,
  needsHelp,
  onDateUnknownChange,
  onNeedsHelpChange,
  onScrollTo,
  plans,
  savedRequestId,
  selectedPlan,
  submissionError,
  submitted,
  submitting,
}) {
  return (
    <section className="section request-section" id="request">
      <div className="request-heading"><p className="eyebrow">Последний шаг</p><h2>Оставьте заявку,<br />а остальное мы уточним</h2><p>Расскажите о планах — менеджер свяжется с вами, проверит дату и поможет собрать трапезу.</p></div>
      <form className="request-form" onSubmit={handleSubmit}>
        <div className="summary-box">
          <div><span>Событие</span><strong>{activeEvent?.title || 'Не выбрано'}</strong></div><button type="button" onClick={() => onScrollTo('events')}>Изменить</button>
          <div><span>Гости</span><strong>{guestCount || '-'} человек</strong></div><button type="button" onClick={() => onScrollTo('seating')}>Изменить</button>
          <div><span>Рассадка</span><strong>{plans.find((plan) => plan.id === selectedPlan)?.title || 'Обсудить с менеджером'}</strong></div><button type="button" onClick={() => onScrollTo('seating')}>Изменить</button>
          <div><span>Меню</span><strong>{activeMenu?.title || 'Обсудить с менеджером'}</strong></div><button type="button" onClick={() => onScrollTo('menu')}>Изменить</button>
        </div>
        <div className="form-grid">
          <label>Ваше имя<input required name="name" placeholder="Как к вам обращаться" /></label>
          <label>Телефон<input required name="phone" type="tel" placeholder="+7 (___) ___-__-__" /></label>
          <label className="date-field">Дата мероприятия{!dateUnknown && <input required name="date" type="date" min={getToday()} />}{dateUnknown && <span className="date-placeholder">Дата пока не определена</span>}<span className="checkbox-line"><input type="checkbox" checked={dateUnknown} onChange={(event) => onDateUnknownChange(event.target.checked)} /> Дата пока не определена</span></label>
          <label>Желаемое время<input name="time" type="time" /></label>
          <label className="wide-field">Комментарий<textarea name="comment" rows="4" placeholder="Расскажите о пожеланиях к трапезе"></textarea></label>
        </div>
        <label className="help-check"><input type="checkbox" checked={needsHelp} onChange={(event) => onNeedsHelpChange(event.target.checked)} /> Нужна помощь в организации трапезы по церковным традициям</label>
        <label className="consent"><input required name="consent" value="accepted" type="checkbox" /> Согласен на обработку персональных данных в соответствии с <a href="#privacy">политикой сайта</a></label>
        <button className="button button-dark submit-button" type="submit" disabled={submitting}>{submitting ? 'Сохраняем заявку...' : 'Отправить заявку'}</button>
        {submissionError && <div className="error-message" role="alert">{submissionError}</div>}
        {submitted && <div className="success-message" role="status">Спасибо! Мы получили вашу заявку. Менеджер свяжется с вами, уточнит детали и проверит, свободен ли зал на выбранную дату.<br /><span>Заявка №{savedRequestId} сохранена в локальной базе данных.</span></div>}
      </form>
    </section>
  )
}
