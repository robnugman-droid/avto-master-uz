import type {
  SiteContentData,
  ServiceItem,
  QAEntry,
  FeedbackSubmission,
} from "./types";

export const SERVICE_CATEGORIES = [
  "Все",
  "ТО и масла",
  "Диагностика и чип",
  "Двигатель и КПП",
  "Ходовая и тормоза",
  "Автоэлектрика",
] as const;

export const DEFAULT_SITE_CONTENT: SiteContentData = {
  hero: {
    eyebrow: "Ташкент, Чиланзар · Посты 01–06 работают до 20:00",
    title: "Точный сервис для городских седанов, кроссоверов и гибридов",
    subtitle:
      "Компьютерная диагностика за 25 минут, регламентное ТО и ремонт ходовой с фиксированной сметой в сумах до начала работ.",
    primaryCta: "Записаться на пост",
    secondaryCta: "Смотреть прайс в сумах",
    statCarsServiced: "4 820",
    statWarrantyMonths: "12 мес",
    statAvgDiagnostic: "25 мин",
  },
  contacts: {
    brandName: "AVTOMASTER PRO",
    city: "Ташкент",
    address: "г. Ташкент, Чиланзарский р-н, пр. Бунёдкор, 42",
    phonePrimary: "+998 (90) 842-15-00",
    phoneSecondary: "+998 (71) 205-44-10",
    workHours: "Пн–Сб: 08:30 – 20:00",
    telegramHandle: "@avtomaster_uz_bot",
  },
  promo: {
    title: "Комплексная проверка перед дальней дорогой или покупкой авто",
    description:
      "Компьютерное сканирование всех блоков OBD-II, эндоскопия цилиндров, замер компрессии, проверка геометрии ходовой и состояния ВВБ гибридов.",
    priceUzs: 290000,
    oldPriceUzs: 450000,
    badgeText: "Сезонный пакет",
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    category: "ТО и масла",
    title: "Замена масла двигателя и масляного фильтра",
    description:
      "Слив отработки, замена уплотнительной шайбы, установка фильтра и сброс сервисного интервала (без учёта стоимости масла).",
    price_uzs: 120000,
    duration: "35 мин",
    is_popular: true,
    sort_order: 1,
  },
  {
    id: 2,
    category: "ТО и масла",
    title: "Полная аппаратная замена масла АКПП / CVT",
    description:
      "Промывка контура, замена фильтра поддона и выставление точного уровня при рабочей температуре ATF.",
    price_uzs: 480000,
    duration: "1.5 часа",
    is_popular: true,
    sort_order: 2,
  },
  {
    id: 3,
    category: "Диагностика и чип",
    title: "Компьютерная диагностика дилерским сканером",
    description:
      "Чтение ошибок всех ЭБУ, анализ топливных коррекций, работы лямбда-зондов и параметров КПП.",
    price_uzs: 180000,
    duration: "25 мин",
    is_popular: true,
    sort_order: 3,
  },
  {
    id: 4,
    category: "Диагностика и чип",
    title: "Проверка гибридной системы и остатка ВВБ (BYD, Toyota, Li)",
    description:
      "Балансировка ячеек, проверка инвертора, термоменеджмента батареи и выдача печатного отчёта SOH.",
    price_uzs: 260000,
    duration: "40 мин",
    is_popular: false,
    sort_order: 4,
  },
  {
    id: 5,
    category: "Двигатель и КПП",
    title: "Замена комплекта ГРМ (ремень или цепь)",
    description:
      "Фиксация распредвалов специнструментом, замена роликов, помпы и контроль фаз газораспределения.",
    price_uzs: 950000,
    duration: "4 часа",
    is_popular: false,
    sort_order: 5,
  },
  {
    id: 6,
    category: "Двигатель и КПП",
    title: "Чистка форсунок и дроссельной заслонки на стенде",
    description:
      "Ультразвуковая или сольвентная очистка с проверкой распыла, герметичности и адаптацией дросселя.",
    price_uzs: 340000,
    duration: "1.5 часа",
    is_popular: false,
    sort_order: 6,
  },
  {
    id: 7,
    category: "Ходовая и тормоза",
    title: "3D развал-схождение на стенде Hunter",
    description:
      "Проверка углов установки колёс на двух осях, регулировка рулевых тяг и калибровка датчика руля.",
    price_uzs: 220000,
    duration: "45 мин",
    is_popular: true,
    sort_order: 7,
  },
  {
    id: 8,
    category: "Ходовая и тормоза",
    title: "Замена тормозных колодок и проточка дисков (ось)",
    description:
      "Обслуживание направляющих суппортов высокотемпературной смазкой и контроль толщины диска.",
    price_uzs: 190000,
    duration: "50 мин",
    is_popular: false,
    sort_order: 8,
  },
  {
    id: 9,
    category: "Автоэлектрика",
    title: "Поиск утечки тока и ремонт электропроводки",
    description:
      "Тепловизионный и мультиметровый поиск паразитного потребления, восстановление жгутов и блоков.",
    price_uzs: 250000,
    duration: "1 час",
    is_popular: false,
    sort_order: 9,
  },
  {
    id: 10,
    category: "Автоэлектрика",
    title: "Заправка и диагностика автокондиционера R134a / R1234yf",
    description:
      "Вакуумирование системы, тест герметичности, добавление компрессорного масла и точная заправка по весам.",
    price_uzs: 280000,
    duration: "45 мин",
    is_popular: true,
    sort_order: 10,
  },
];

export const DEFAULT_QA_ENTRIES: QAEntry[] = [
  {
    id: 1,
    question: "Сколько стоит замена масла в двигателе?",
    answer:
      "Работа по замене масла и фильтра стоит от 120 000 сум и занимает около 35 минут. Оригинальное масло и фильтр можем подобрать прямо в нашем боксе (Chevrolet, Kia, Hyundai, BYD, Toyota) или залить ваши.",
    keywords: ["замена масла", "масло", "двигатель", "то", "стоимость", "сколько стоит"],
    source: "admin",
    model: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 2,
    question: "Где вы находитесь и какой график работы?",
    answer:
      "Мы находимся по адресу: г. Ташкент, Чиланзарский р-н, пр. Бунёдкор, 42. Работаем с понедельника по субботу с 08:30 до 20:00. Телефон для записи: +998 (90) 842-15-00.",
    keywords: ["адрес", "где находитесь", "график", "часы работы", "телефон", "ташкент"],
    source: "admin",
    model: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 3,
    question: "Делаете ли вы диагностику гибридов BYD и Toyota?",
    answer:
      "Да, проводим полную диагностику гибридных авто и электромобилей (BYD Song, Chazor, Toyota Camry Hybrid, Li Auto): проверяем состояние высоковольтной батареи (SOH), инвертор и систему охлаждения. Стоимость — 260 000 сум.",
    keywords: ["гибрид", "byd", "toyota", "батарея", "диагностика", "электромобиль"],
    source: "admin",
    model: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: 4,
    question: "Сколько стоит 3D развал-схождение?",
    answer:
      "3D развал-схождение на стенде Hunter стоит 220 000 сум за две оси, процедура занимает 45 минут. Перед регулировкой мастер бесплатно проверяет люфты в рулевых наконечниках и шаровых.",
    keywords: ["развал", "схождение", "hunter", "колёса", "ходовая"],
    source: "admin",
    model: null,
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export const DEFAULT_FEEDBACK_SEED: FeedbackSubmission[] = [
  {
    id: 1,
    name: "Сардор Каримов",
    phone: "+998 (90) 514-22-88",
    car_model: "Chevrolet Tracker 2023",
    service_interest: "ТО и масла",
    message: "Нужна замена масла и проверка передней стойки после ямы.",
    source: "web",
    telegram_user_id: null,
    telegram_sent: true,
    status: "new",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Азизбек Рахимов",
    phone: "+998 (93) 701-19-04",
    car_model: "BYD Song Plus DM-i",
    service_interest: "Диагностика и чип",
    message: "Хочу проверить SOH батареи и сделать плановое ТО на 30 000 км.",
    source: "telegram_mini_app",
    telegram_user_id: "548291032",
    telegram_sent: true,
    status: "in_progress",
    created_at: new Date().toISOString(),
  },
];
