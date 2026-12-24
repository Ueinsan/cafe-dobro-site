export default function Lightbox({ image, onClose }) {
  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Просмотр фотографии" onClick={onClose}>
      <button type="button" className="lightbox-close" aria-label="Закрыть" onClick={onClose}>Закрыть</button>
      <img src={image.image} alt={image.alt || image.title} onClick={(event) => event.stopPropagation()} />
      <p>{image.caption || image.title}</p>
    </div>
  )
}
