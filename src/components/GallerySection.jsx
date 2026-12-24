export default function GallerySection({ gallery, onOpenImage }) {
  return (
    <section className="section gallery-section" id="gallery"><div className="section-heading"><p className="eyebrow">Зал в деталях</p><h2>Место, которое<br />запоминается</h2><p>Посмотрите, как выглядит кафе в обычный день и во время семейного праздника.</p></div><div className="gallery-grid">{gallery.map(([image, caption, alt], index) => <button type="button" className={`gallery-item gallery-item-${index + 1}`} key={caption} onClick={() => onOpenImage({ image, caption, alt })}><img src={image} alt={alt} /><span>{caption}</span></button>)}</div></section>
  )
}
