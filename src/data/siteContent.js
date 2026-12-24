import interiorImage from '../../assets/cafe-interior.webp'
import galleryOne from '../../assets/cafe-gallery-01.webp'
import galleryTwo from '../../assets/cafe-gallery-02.webp'
import galleryThree from '../../assets/cafe-gallery-03.webp'
import banquetImage from '../../assets/cafe-banquet.webp'
import memorialImage from '../../assets/cafe-memorial.webp'
import { menus as catalogMenus, plans as catalogPlans } from '../../shared/catalog.js'

export const events = [
  ['wedding-ritual', 'Трапеза после венчания', 'Тихий семейный праздник после таинства'],
  ['christening', 'Крестины', 'Семейная трапеза после крещения'],
  ['memorial', 'Поминальная трапеза', 'Спокойная встреча в памятный день'],
  ['wedding', 'Свадебный банкет', 'Праздник для близких людей'],
  ['anniversary', 'Годовщина свадьбы', 'Вечер в кругу семьи'],
  ['birthday', 'День рождения или юбилей', 'Тёплое торжество без суеты'],
  ['name-day', 'Именины', 'Домашний обед для родных'],
  ['family-lunch', 'Семейный обед', 'Встреча за одним столом'],
  ['parish', 'Приходская встреча', 'Общее дело и общая трапеза'],
  ['other', 'Другое событие', 'Расскажите, что вы планируете'],
].map(([id, title, description]) => ({ id, title, description }))

const planDetails = {
  'long-table': { image: galleryTwo, alt: 'Общий стол в зале кафе' },
  'u-shape': { image: banquetImage, alt: 'Праздничная сервировка в кафе' },
  'separate-tables': { image: galleryThree, alt: 'Столы для большой компании' },
}

const menuDetails = {
  banquet: {
    type: 'Банкетное',
    image: banquetImage,
    dishes: ['Салат с сезонными овощами', 'Закуски и домашние соленья', 'Горячее блюдо на выбор', 'Монастырская выпечка и десерт', 'Морс, чай и вода'],
  },
  fasting: {
    type: 'Постное',
    image: galleryOne,
    dishes: ['Овощные закуски', 'Суп дня', 'Горячее постное блюдо', 'Выпечка без скоромных продуктов', 'Морс, чай и вода'],
  },
  memorial: {
    type: 'Поминальное',
    image: memorialImage,
    dishes: ['Кутья', 'Салат и холодные закуски', 'Первое блюдо', 'Горячее блюдо с гарниром', 'Чай и выпечка'],
  },
}

export const plans = catalogPlans.map((plan) => ({ ...plan, ...planDetails[plan.id] }))
export const menus = catalogMenus.map((menu) => ({ ...menu, ...menuDetails[menu.id] }))
export const hallCapacity = Math.max(...plans.map((plan) => plan.max))

export const gallery = [
  [interiorImage, 'Зал кафе «Доброты»', 'Интерьер кафе Доброты'],
  [galleryOne, 'Семейный обед в спокойной обстановке', 'Сервировка стола в кафе'],
  [galleryTwo, 'Общий стол для небольшой компании', 'Стол для гостей кафе'],
  [galleryThree, 'Праздничная сервировка', 'Праздничные столы в кафе'],
]

export const faqs = [
  ['Как согласовать дату?', 'Оставьте заявку с желаемой датой или позвоните нам. Менеджер проверит свободный зал и предложит удобное время.'],
  ['Можно ли заранее посмотреть зал?', 'Да, предварительный просмотр согласовывается по телефону в часы связи.'],
  ['Есть ли постное меню?', 'Да, мы подготовим постный вариант меню и поможем учесть постные дни.'],
  ['Можно ли принести свой торт?', 'Условия для своего торта лучше уточнить у менеджера при согласовании мероприятия.'],
  ['Как найти вход со стороны монастыря?', 'От ворот пройдите в сторону часовни святого князя Даниила, затем вдоль сквера к кафе. Точный маршрут менеджер подскажет по телефону.'],
]
