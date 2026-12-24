export default function Header() {
  return (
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
  )
}
