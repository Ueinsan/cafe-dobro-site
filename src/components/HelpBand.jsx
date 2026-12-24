export default function HelpBand({ onDiscuss }) {
  return (
    <section className="help-band"><div><p className="eyebrow eyebrow-light">Мы рядом на каждом этапе</p><h2>Помощь в организации<br />трапезы при монастыре</h2></div><div className="help-content"><p>«Доброты» - кафе при монастыре. Мы поможем организовать трапезу после венчания или крещения, поминальный обед или приходскую встречу с соблюдением церковных правил и традиций. Подскажем, как учесть постные дни при выборе блюд, обсудим порядок трапезы и подготовим зал к приходу гостей.</p><button className="button button-light" type="button" onClick={onDiscuss}>Обсудить трапезу <span>→</span></button></div></section>
  )
}
