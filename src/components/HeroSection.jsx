import interiorImage from '../../assets/cafe-interior.webp'

export default function HeroSection({ hallCapacity, onChooseSeating }) {
  return (
    <section className="hero" id="top">
      <div className="hero-photo"><img src={interiorImage} alt="Интерьер кафе Доброты" /></div>
      <div className="hero-copy">
        <p className="eyebrow">Данилов монастырь - Москва</p>
        <h1>Аренда зала кафе «Доброты» при монастыре</h1>
        <p className="hero-text">Здесь можно собраться с близкими после венчания или крещения, провести семейный праздник, поминальную трапезу или приходскую встречу. Укажите, сколько будет гостей, и посмотрите, как можно расставить столы в зале.</p>
        <div className="hero-actions"><button className="button button-dark" type="button" onClick={onChooseSeating}>Подобрать рассадку <span>→</span></button><a className="text-link" href="#menu">Посмотреть меню <span>→</span></a></div>
        <div className="hero-facts"><div><span>Вместимость</span><strong>до {hallCapacity} гостей</strong></div><div><span>Адрес</span><strong>напротив часовни<br />святого князя Даниила</strong></div><div><span>Часы связи</span><strong>ежедневно<br />с 8:00 до 19:00</strong></div></div>
      </div>
    </section>
  )
}
