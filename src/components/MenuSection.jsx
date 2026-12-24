export default function MenuSection({ menus, activeMenu, guestCount, menuTotal, selectedMenu, onSelectMenu, onDiscuss }) {
  return (
    <section className="section menu-section" id="menu">
      <div className="menu-intro"><p className="eyebrow">Шаг 03 - Меню</p><h2>Трапеза, собранная<br />с заботой</h2><p>Выберите вариант меню - предварительная стоимость обновится автоматически.</p><div className="menu-total"><span>Предварительная стоимость меню</span><strong>{activeMenu ? `${menuTotal.toLocaleString('ru-RU')} руб.` : 'Выберите меню'}</strong>{activeMenu && <small>{activeMenu.price.toLocaleString('ru-RU')} руб. x {guestCount} гостей</small>}</div></div>
      <div className="menu-list"><div className="menu-options" role="radiogroup" aria-label="Выберите один вариант меню">{menus.map((menu) => {
        const isSelected = selectedMenu === menu.id

        return <article className={`menu-card ${isSelected ? 'is-selected' : ''}`} key={menu.id}>
          <div className="menu-card-image"><img src={menu.image} alt={menu.title} /><span>{menu.type}</span></div>
          <div className="menu-card-content">
            <div className="menu-card-top"><div><h3>{menu.title}</h3><p className="menu-price">{menu.price.toLocaleString('ru-RU')} руб. <span>на человека</span></p></div>
              <button className={`select-control ${isSelected ? 'is-selected' : ''}`} type="button" role="radio" onClick={() => onSelectMenu(menu.id)} aria-checked={isSelected} aria-label={`${isSelected ? 'Выбрано' : 'Выбрать'}: ${menu.title}`}>
                <span className="select-control-mark" aria-hidden="true">{isSelected ? '✓' : ''}</span>{isSelected ? 'Выбрано' : 'Выбрать'}
              </button>
            </div>
            <ul>{menu.dishes.map((dish) => <li key={dish}>{dish}</li>)}</ul>
          </div>
        </article>
      })}</div><button className="manager-option" type="button" onClick={onDiscuss}><span>Не знаете, что выбрать?</span><strong>Обсудить меню с менеджером →</strong></button></div>
    </section>
  )
}
