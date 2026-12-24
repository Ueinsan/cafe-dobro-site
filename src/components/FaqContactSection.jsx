export default function FaqContactSection({ faqs }) {
  return (
    <section className="faq-contact" id="contacts"><div className="faq"><p className="eyebrow">Ответы на вопросы</p><h2>Часто спрашивают</h2>{faqs.map(([question, answer]) => <details key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</div><div className="contact-panel"><p className="eyebrow">Будем на связи</p><h2>Приезжайте<br />в гости</h2><a className="contact-phone" href="tel:+79253744069">+7 (925) 374-40-69</a><p>Ежедневно с 8:00 до 19:00</p><address>Москва, Даниловский вал,<br />напротив часовни святого князя Даниила</address><a className="map-link" href="https://yandex.ru/maps/?text=Кафе%20Доброты%20Даниловский%20монастырь" target="_blank" rel="noreferrer">Открыть на карте →</a><div className="route-note"><strong>Как найти вход</strong><span>От ворот монастыря пройдите к часовне, затем вдоль сквера до кафе. Если сомневаетесь, позвоните нам.</span></div></div></section>
  )
}
