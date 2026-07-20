const BP = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

export type Category = 'верх' | 'верхній-одяг' | 'трикотаж' | 'база' | 'аксесуари';

export interface Product {
  id: string;
  sku: string;
  name: string;
  price: number;
  category: Category;
  img: string;
  desc: string;
  composition: string;
  care: string;
  sizes: string[];
  createdAt: number;
}

export const PRODUCTS: Product[] = [
  {
    id: 'top-nord',
    sku: 'FRM-101',
    name: 'Топ «Норд»',
    price: 1890,
    category: 'верх',
    img: BP + '/assets/img/top-nord.jpg',
    desc: 'Прямий крій із щільної бавовни, високий комір-стійка та мінімалістичний шов на спині.',
    composition: 'Бавовна 100%',
    care: 'Прати при 30°, не відбілювати, гладити з виворота.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 1,
  },
  {
    id: 'blazer-granit',
    sku: 'FRM-102',
    name: 'Жакет «Граніт»',
    price: 4200,
    category: 'верхній-одяг',
    img: BP + '/assets/img/blazer-granit.jpg',
    desc: 'Жакет оверсайз із вовняної тканини, підкладені плечі та єдиний прихований гудзик.',
    composition: 'Вовна 80%, поліестер 20%',
    care: 'Тільки хімчистка, не прати у машині.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 2,
  },
  {
    id: 'coat-graf',
    sku: 'FRM-103',
    name: 'Пальто «Граф»',
    price: 6800,
    category: 'верхній-одяг',
    img: BP + '/assets/img/coat-graf.jpg',
    desc: 'Двобортне пальто максимальної довжини з вовняного драпу, широкі лацкани та пояс у комплекті.',
    composition: 'Вовна 70%, кашемір 30%',
    care: 'Тільки хімчистка, зберігати на широких плічках.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 3,
  },
  {
    id: 'top-organza',
    sku: 'FRM-104',
    name: 'Топ «Серпанок»',
    price: 2400,
    category: 'верх',
    img: BP + '/assets/img/top-organza.jpg',
    desc: 'Напівпрозорий топ з органзи на тонких бретелях, вільний силует для шарування.',
    composition: 'Поліестер 100% (органза)',
    care: 'Ручне прання при 30°, не викручувати, сушити на плічках.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 4,
  },
  {
    id: 'mohair-knit',
    sku: 'FRM-105',
    name: 'Светр «Хмара»',
    price: 3200,
    category: 'трикотаж',
    img: BP + '/assets/img/mohair-knit.jpg',
    desc: "Об'ємний светр з мохеру грубої в'язки, спущена лінія плеча та рукав реглан.",
    composition: 'Мохер 60%, вовна 40%',
    care: 'Ручне прання при 30°, сушити у горизонтальному положенні.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 5,
  },
  {
    id: 'knit-stack',
    sku: 'FRM-106',
    name: 'Кардиган «Крафт»',
    price: 3600,
    category: 'трикотаж',
    img: BP + '/assets/img/knit-stack.jpg',
    desc: "Подовжений кардиган щільної в'язки без застібки, накладні кишені та рубчик по низу.",
    composition: 'Бавовна 70%, акрил 30%',
    care: 'Прати при 30° у щадному режимі, не сушити в машині.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 6,
  },
  {
    id: 'basics-rack',
    sku: 'FRM-107',
    name: 'Базовий сет 3 футболки',
    price: 1500,
    category: 'база',
    img: BP + '/assets/img/basics-rack.jpg',
    desc: 'Три бавовняні футболки прямого крою — чорна, біла, кістка — базовий шар під будь-який образ.',
    composition: 'Бавовна 100%',
    care: 'Прати при 40°, можна відбілювати без хлору.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 7,
  },
  {
    id: 'dress-dune',
    sku: 'FRM-108',
    name: 'Сукня-пальто «Дюна»',
    price: 5600,
    category: 'верхній-одяг',
    img: BP + '/assets/img/dress-dune.jpg',
    desc: 'Сукня-пальто з габардину подовженого крою, поясом на талії та функціональними кишенями.',
    composition: 'Бавовна 100% (габардин)',
    care: 'Хімчистка або делікатне прання при 30°.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 8,
  },
  {
    id: 'look-shirt-pants',
    sku: 'FRM-109',
    name: 'Комплект «Силует»',
    price: 4900,
    category: 'база',
    img: BP + '/assets/img/look-shirt-pants.jpg',
    desc: 'Комплект сорочка + прямі штани з бавовняно-лляної тканини, скроєні як єдиний силует.',
    composition: 'Бавовна 65%, льон 35%',
    care: 'Прати при 30°, прасувати теплою праскою.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 9,
  },
  {
    id: 'sandali-dune',
    sku: 'FRM-110',
    name: 'Босоніжки «Дюна»',
    price: 3400,
    category: 'аксесуари',
    img: BP + '/assets/img/sandali-dune.jpg',
    desc: 'Ремінці з натуральної шкіри в тон пісочної гами, стійкий каблук 6 см — з того самого виробництва, що й дроп одягу.',
    composition: 'Шкіра 100% (верх і підкладка), гумова підошва',
    care: 'Протирати вологою тканиною, зберігати з дерев’яними колодками.',
    sizes: ['36', '37', '38', '39', '40'],
    createdAt: 10,
  },
  {
    id: 'bag-terra',
    sku: 'FRM-111',
    name: 'Сумка «Терра»',
    price: 2900,
    category: 'аксесуари',
    img: BP + '/assets/img/bag-terra.jpg',
    desc: 'Крос-боді сумка з гладкої шкіри теракотового кольору, регульований ремінь і магнітна застібка.',
    composition: 'Шкіра 100%, підкладка — бавовна',
    care: 'Не мочити, зберігати в пилозахисному чохлі.',
    sizes: ['ONE SIZE'],
    createdAt: 11,
  },
  {
    id: 'suede-jacket',
    sku: 'FRM-112',
    name: 'Куртка «Замша»',
    price: 7200,
    category: 'верхній-одяг',
    img: BP + '/assets/img/suede-jacket.jpg',
    desc: "Куртка-косуха з м'якої замші графітового відтінку, відкладний комір і металева фурнітура.",
    composition: 'Замша (штучна) 100%, підкладка — поліестер',
    care: 'Тільки хімчистка, не прати.',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    createdAt: 12,
  },
];

export const CATEGORIES: { tag: Category | 'всі'; label: string }[] = [
  { tag: 'всі', label: 'ВСІ' },
  { tag: 'верх', label: 'ВЕРХ' },
  { tag: 'верхній-одяг', label: 'ВЕРХНІЙ ОДЯГ' },
  { tag: 'трикотаж', label: 'ТРИКОТАЖ' },
  { tag: 'база', label: 'БАЗА' },
  { tag: 'аксесуари', label: 'АКСЕСУАРИ' },
];

export const PROMO: Record<string, number> = { FORMA10: 0.1 };
export const DELIVERY_FREE_FROM = 3000;
export const DELIVERY_FEE = 120;

export const productById = (id: string) => PRODUCTS.find((p) => p.id === id);
export const uah = (n: number) =>
  `₴${Math.round(n)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}`;

export const LOOKS = [
  { img: 'hero.jpg', id: 'top-nord', cap: 'LOOK_01 / ТРЕНЧ «ДЮНА»' },
  { img: 'dress-dune.jpg', id: 'dress-dune', cap: 'LOOK_02 / СУКНЯ-ПАЛЬТО «ДЮНА»' },
  { img: 'coat-graf.jpg', id: 'coat-graf', cap: 'LOOK_03 / ПАЛЬТО «ГРАФ»' },
  { img: 'top-organza.jpg', id: 'top-organza', cap: 'LOOK_04 / ТОП «СЕРПАНОК»' },
  { img: 'suede-jacket.jpg', id: 'suede-jacket', cap: 'LOOK_05 / КУРТКА «ЗАМША»' },
  { img: 'knit-stack.jpg', id: 'knit-stack', cap: 'LOOK_06 / КАРДИГАН «КРАФТ»' },
].map((l) => ({ ...l, img: BP + '/assets/img/' + l.img }));
