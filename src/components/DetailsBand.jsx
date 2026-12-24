export default function DetailsBand({ hallCapacity }) {
  return (
    <section className="details-band"><div className="details-main"><p className="eyebrow">Условия аренды</p><h2>Всё необходимое<br />для спокойного вечера</h2><div className="details-columns"><div><span>Вместимость</span><strong>до {hallCapacity} гостей</strong></div><div><span>Продолжительность</span><strong>уточняется<br />при бронировании</strong></div><div><span>В стоимость входит</span><strong>зал, сервировка,<br />уборка после события</strong></div><div><span>Предоплата</span><strong>уточняется<br />с менеджером</strong></div></div><p className="terms-note">Фактические условия и вместимость необходимо подтвердить у кафе перед бронированием.</p></div><div className="equipment"><p className="eyebrow">В зале есть</p><ul><li>Гардероб</li><li>Детские стулья</li><li>Доступ с коляской</li><li>Звуковое оборудование</li><li>Экран для презентаций</li><li>Парковка поблизости</li></ul></div></section>
  )
}
