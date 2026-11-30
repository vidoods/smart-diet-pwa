import React, { useState } from 'react';
import {
  BookOpen,
  Scale,
  TrendingDown,
  TrendingUp,
  HeartPulse,
  Clock,
  Droplets,
  Flame,
  Ban,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  ShieldAlert
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const RULES_CONTENT = {
  ru: {
    introBadge: 'Методика сбалансированного рациона',
    introTitle: 'Как работает система питания и зачем она нужна',
    introText:
      'Это практичный конструктор рациона, который автоматически рассчитывает вашу индивидуальную норму калорий, белков, жиров и углеводов под ваш рост, вес, возраст и уровень активности. Никаких голодовок и подсчёта каждой крошки вручную — вы просто выбираете любимые блюда из списка, а приложение само подстраивает вес порций под вашу цель.',
    goalsHeading: 'Как рацион помогает под вашу цель',
    goals: [
      {
        id: 'loss',
        title: 'Снижение веса',
        badge: 'Комфортный дефицит',
        icon: TrendingDown,
        color: 'emerald',
        text: 'Плавное уменьшение жировой прослойки за счёт сбалансированного дефицита калорий, контроля инсулиновых пиков и регулярного дробного питания без чувства голода и потери мышечной массы.'
      },
      {
        id: 'maintain',
        title: 'Поддержание формы и здоровья',
        badge: 'Стабильный баланс',
        icon: HeartPulse,
        color: 'sky',
        text: 'Ровный уровень энергии в течение дня, нормализация пищеварения, стабильное самочувствие и закрепление достигнутого веса без откатов.'
      },
      {
        id: 'gain',
        title: 'Набор качественной массы',
        badge: 'Профицит + белок',
        icon: TrendingUp,
        color: 'amber',
        text: 'Увеличение объёма порций за счёт сложных углеводов, полноценного белка и полезных жиров для роста мышц без накопления лишнего жира.'
      }
    ],
    principlesHeading: '5 ключевых принципов',
    principles: [
      {
        num: 1,
        title: 'Режим приёмов пищи по биологическим часам',
        icon: Clock,
        summary: '4–5 приёмов пищи без пропусков стабилизируют уровень энергии и защищают от вечернего переедания.',
        points: [
          'Завтрак: 06:00 – 09:00 (не позднее чем через 2 часа после пробуждения — пропускать нельзя).',
          'Второй завтрак: 09:00 – 11:00 (фрукты, ягоды, кисломолочные продукты или орехи).',
          'Обед: 12:00 – 14:00 (основной приём сложных углеводов, белка и овощей).',
          'Полдник (при необходимости): 15:00 – 17:00.',
          'Ужин: 17:00 – 20:00 (строго за 3–4 часа до сна — лёгкий белок с овощами).'
        ]
      },
      {
        num: 2,
        title: 'Водный баланс и напитки',
        icon: Droplets,
        summary: 'Чистая вода поддерживает обмен веществ и предотвращает ложное чувство голода.',
        points: [
          'Суточная норма: 1,5 – 2 литра чистой негазированной воды комнатной температуры (из расчёта 30 мл на 1 кг идеальной массы тела), пить небольшими порциями по 200–300 мл.',
          'В холодное время года в норму жидкости можно включать травяные чаи (мята, ромашка, мелисса, имбирь, но не липа и шиповник).',
          'Чёрный и зелёный чай, кофе, супы и другие напитки в суточную норму воды не входят.',
          'Заварной чай и натуральный кофе разрешены без сахара (не более 2 чашек в день; растворимый кофе исключается). Каждую чашку чая или кофе желательно компенсировать 2 чашками чистой воды.'
        ]
      },
      {
        num: 3,
        title: 'Правильные жиры и способ приготовления',
        icon: Flame,
        summary: 'Качественные жиры необходимы для усвоения жирорастворимых витаминов и длительного чувства сытости.',
        points: [
          'Ежедневно в рационе: 1 ч. л. сливочного масла и 1–2 ст. л. нерафинированного растительного масла в салаты.',
          'Для жарки и тушения используйте топлёное масло (масло гхи) вместо растительного.',
          'Предпочтительные способы готовки: на пару, тушение, запекание, варка или гриль.',
          'При варке мясных супов первый бульон после 15–20 минут кипения обязательно сливайте.'
        ]
      },
      {
        num: 4,
        title: 'Выбор базовых продуктов: белок, крупы и молочное',
        icon: CheckCircle2,
        summary: 'Сбалансированный состав нутриентов обеспечивает организм аминокислотами, клетчаткой и Омега-3.',
        points: [
          'Мясо и птица: любые нежирные сорта (индейка, курица, говядина, телятина, кролик) с удалением кожи и видимого жира. Свинина исключается.',
          'Рыба и морепродукты: любые сорта, особенно ценна жирная морская рыба (лосось, скумбрия, форель) как источник Омега-3.',
          'Крупы: только цельнозерновые (гречка, овсяная крупа долгой варки — не хлопья, неочищенный рис, булгур, ячневая, чечевица). Замачивание перед варкой сокращает время готовки и сохраняет витамины.',
          'Молочные продукты средней жирности: творог до 9%, сметана до 20%, кефир до 2,5%, ряженка до 4%, натуральный йогурт без добавок до 4,5%, любой сыр. Обезжиренные продукты 0% не используются.'
        ]
      },
      {
        num: 5,
        title: 'Контроль порций, соли и активности',
        icon: Scale,
        summary: 'Точный вес готового блюда гарантирует попадание в вашу персональную норму КБЖУ.',
        points: [
          'Все граммовки в конструкторе меню указаны для ГОТОВОГО блюда. Можно съесть чуть меньше, но не превышать указанный вес.',
          'Соль: до 5 г в сутки (неполная чайная ложка), острые специи — умеренно, чтобы не раздражать пищеварительный тракт и не возбуждать аппетит.',
          'После приёма пищи не принимайте горизонтальное положение минимум 30 минут, а в течение дня поддерживайте умеренную физическую активность.',
          'Раз в неделю полезно проводить разгрузочный день (особенно после праздничных застолий или перееданий) для мягкой разгрузки пищеварения.'
        ]
      }
    ],
    excludedTitle: 'Что полностью исключается из рациона',
    excludedDesc: 'Эти продукты задерживают жидкость, провоцируют скачки сахара в крови и тормозят снижение веса:',
    excludedItems: [
      'Сахар, фруктоза и любые сахарозаменители',
      'Колбасы, сосиски, ветчина, бекон и магазинные мясные полуфабрикаты',
      'Солёная и копчёная рыба, селёдка, сушёные кальмары',
      'Майонез и магазинные соусы с сахаром и трансжирами',
      'Сладкие газированные напитки, пакетированные соки, квас, пиво (включая безалкогольное)',
      'Чипсы, солёные сухарики, жареные семечки и фастфуд',
      'Свинина и жирные сорта мяса'
    ],
    limitedTitle: 'Продукты с контролем порций',
    limitedItems: [
      'Сладкие фрукты с высоким гликемическим индексом: банан, виноград, манго, арбуз, дыня (употребляются только в первой половине дня)',
      'Картофель и макароны из твёрдых сортов пшеницы (строго в рамках порции на обед)',
      'Орехи (миндаль, грецкий, фундук) и сухофрукты',
      'Цельнозерновой хлеб и мёд (в строго заданном весе)'
    ],
    stabilizeTitle: 'Как удержать вес после похудения',
    stabilizePrefix: 'Когда вы достигнете желаемого веса, переключите цель в разделе ',
    stabilizeProfile: '«Профиль»',
    stabilizeMiddle: ' на ',
    stabilizeGoal: '«Поддержание веса»',
    stabilizeSuffix:
      '. Программа плавно пересчитает размер порций под поддерживающую калорийность, сохранив привычный режим и любимые блюда без эффекта возврата килограммов. Раз в 1–2 недели на этапе стабилизации допустим 1 свободный приём пищи (Cheat meal).'
  },

  uk: {
    introBadge: 'Методика збалансованого раціону',
    introTitle: 'Як працює система харчування і навіщо вона потрібна',
    introText:
      'Це практичний конструктор раціону, який автоматично розраховує вашу індивідуальну норму калорій, білків, жирів і вуглеводів під ваш зріст, вагу, вік та рівень активності. Жодних голодувань і підрахунку кожної крихти вручну — ви просто обираєте улюблені страви зі списку, а застосунок сам підлаштовує вагу порцій під вашу мету.',
    goalsHeading: 'Як раціон допомагає під вашу мету',
    goals: [
      {
        id: 'loss',
        title: 'Зниження ваги',
        badge: 'Комфортний дефіцит',
        icon: TrendingDown,
        color: 'emerald',
        text: 'Плавне зменшення жирового прошарку за рахунок збалансованого дефіциту калорій, контролю інсулінових піків та регулярного дробового харчування без відчуття голоду і втрати м’язової маси.'
      },
      {
        id: 'maintain',
        title: 'Підтримка форми та здоров’я',
        badge: 'Стабільний баланс',
        icon: HeartPulse,
        color: 'sky',
        text: 'Рівний рівень енергії протягом дня, нормалізація травлення, стабільне самопочуття та закріплення досягнутої ваги без відкатів.'
      },
      {
        id: 'gain',
        title: 'Набір якісної маси',
        badge: 'Профіцит + білок',
        icon: TrendingUp,
        color: 'amber',
        text: 'Збільшення об’єму порцій за рахунок складних вуглеводів, повноцінного білка та корисних жирів для росту м’язів без накопичення зайвого жиру.'
      }
    ],
    principlesHeading: '5 ключових принципів',
    principles: [
      {
        num: 1,
        title: 'Режим прийомів їжі за біологічним годинником',
        icon: Clock,
        summary: '4–5 прийомів їжі без пропусків стабілізують рівень енергії та захищають від вечірнього переїдання.',
        points: [
          'Сніданок: 06:00 – 09:00 (не пізніше ніж через 2 години після пробудження — пропускати не можна).',
          'Другий сніданок: 09:00 – 11:00 (фрукти, ягоди, кисломолочні продукти або горіхи).',
          'Обід: 12:00 – 14:00 (основний прийом складних вуглеводів, білка та овочів).',
          'Полуденок (за потреби): 15:00 – 17:00.',
          'Вечеря: 17:00 – 20:00 (суворо за 3–4 години до сну — легкий білок з овочами).'
        ]
      },
      {
        num: 2,
        title: 'Водний баланс і напої',
        icon: Droplets,
        summary: 'Чиста вода підтримує обмін речовин і запобігає хибному відчуттю голоду.',
        points: [
          'Добова норма: 1,5 – 2 літри чистої негазованої води кімнатної температури (з розрахунку 30 мл на 1 кг ідеальної маси тіла), пити невеликими порціями по 200–300 мл.',
          'У холодну пору року до норми рідини можна включати трав’яні чаї (м’ята, ромашка, меліса, імбир, але не липа та шипшина).',
          'Чорний і зелений чай, кава, супи та інші напої до добової норми води не входять.',
          'Заварний чай і натуральна кава дозволені без цукру (не більше 2 чашок на день; розчинна кава виключається). Кожну чашку чаю або кави бажано компенсувати 2 чашками чистої води.'
        ]
      },
      {
        num: 3,
        title: 'Правильні жири та спосіб приготування',
        icon: Flame,
        summary: 'Якісні жири необхідні для засвоєння жиророзчинних вітамінів і тривалого відчуття ситості.',
        points: [
          'Щодня в раціоні: 1 ч. л. вершкового масла і 1–2 ст. л. нерафінованої рослинної олії в салати.',
          'Для смаження та тушкування використовуйте топлене масло (масло гхі) замість рослинної олії.',
          'Бажані способи приготування: на парі, тушкування, запікання, варіння або гриль.',
          'Під час варіння м’ясних супів перший бульйон після 15–20 хвилин кипіння обов’язково зливайте.'
        ]
      },
      {
        num: 4,
        title: 'Вибір базових продуктів: білок, крупи та молочне',
        icon: CheckCircle2,
        summary: 'Збалансований склад нутрієнтів забезпечує організм амінокислотами, клітковиною та Омега-3.',
        points: [
          'М’ясо та птиця: будь-які нежирні сорти (індичка, курка, яловичина, телятина, кролик) з видаленням шкіри та видимого жиру. Свинина виключається.',
          'Риба та морепродукти: будь-які сорти, особливо цінна жирна морська риба (лосось, скумбрія, форель) як джерело Омега-3.',
          'Крупи: тільки цільнозернові (гречка, вівсяна крупа тривалого варіння — не пластівці, нешліфований рис, булгур, ячна, сочевиця). Замочування перед варінням скорочує час готування та зберігає вітаміни.',
          'Молочні продукти середньої жирності: сир кисломолочний до 9%, сметана до 20%, кефір до 2,5%, ряжанка до 4%, натуральний йогурт без добавок до 4,5%, будь-який сир. Знежирені продукти 0% не використовуються.'
        ]
      },
      {
        num: 5,
        title: 'Контроль порцій, солі та активності',
        icon: Scale,
        summary: 'Точна вага готової страви гарантує потрапляння у вашу персональну норму КБЖВ.',
        points: [
          'Усі грамовки в конструкторі меню вказані для ГОТОВОЇ страви. Можна з’їсти трохи менше, але не перевищувати вказану вагу.',
          'Сіль: до 5 г на добу (неповна чайна ложка), гострі спеції — помірно, щоб не подразнювати травний тракт і не збуджувати апетит.',
          'Після прийому їжі не приймайте горизонтальне положення щонайменше 30 хвилин, а протягом дня підтримуйте помірну фізичну активність.',
          'Раз на тиждень корисно проводити розвантажувальний день (особливо після святкових застіль або переїдань) для м’якого розвантаження травлення.'
        ]
      }
    ],
    excludedTitle: 'Що повністю виключається з раціону',
    excludedDesc: 'Ці продукти затримують рідину, провокують стрибки цукру в крові та гальмують зниження ваги:',
    excludedItems: [
      'Цукор, фруктоза та будь-які цукрозамінники',
      'Ковбаси, сосиски, шинка, бекон та магазинні м’ясні напівфабрикати',
      'Солона та копчена риба, оселедець, сушені кальмари',
      'Майонез та магазинні соуси з цукром і трансжирами',
      'Солодкі газовані напої, пакетовані соки, квас, пиво (включаючи безалкогольне)',
      'Чипси, солоні сухарики, смажене насіння та фастфуд',
      'Свинина та жирні сорти м’яса'
    ],
    limitedTitle: 'Продукти з контролем порцій',
    limitedItems: [
      'Солодкі фрукти з високим глікемічним індексом: банан, виноград, манго, кавун, диня (вживаються лише в першій половині дня)',
      'Картопля та макарони з твердих сортів пшениці (суворо в межах порції на обід)',
      'Горіхи (мигдаль, волоський, фундук) і сухофрукти',
      'Цільнозерновий хліб і мед (у суворо заданій вазі)'
    ],
    stabilizeTitle: 'Як утримати вагу після схуднення',
    stabilizePrefix: 'Коли ви досягнете бажаної ваги, перемкніть мету в розділі ',
    stabilizeProfile: '«Профіль»',
    stabilizeMiddle: ' на ',
    stabilizeGoal: '«Підтримка поточної ваги»',
    stabilizeSuffix:
      '. Програма плавно перерахує розмір порцій під підтримувальну калорійність, зберігши звичний режим та улюблені страви без ефекту повернення кілограмів. Раз на 1–2 тижні на етапі стабілізації допустимий 1 вільний прийом їжі (Cheat meal).'
  },

  en: {
    introBadge: 'Balanced Nutrition Methodology',
    introTitle: 'How the nutrition system works and why you need it',
    introText:
      'This is a practical meal builder that automatically calculates your personalized daily target for calories, protein, fats, and carbs based on your height, weight, age, and activity level. No starving or manual calorie counting — just pick your favorite dishes from the list, and the app scales every portion to match your goal.',
    goalsHeading: 'How the plan adapts to your goal',
    goals: [
      {
        id: 'loss',
        title: 'Weight Loss',
        badge: 'Comfortable Deficit',
        icon: TrendingDown,
        color: 'emerald',
        text: 'Gradual fat reduction through a balanced caloric deficit, steady insulin control, and regular structured meals without hunger or muscle loss.'
      },
      {
        id: 'maintain',
        title: 'Maintenance & Health',
        badge: 'Steady Balance',
        icon: HeartPulse,
        color: 'sky',
        text: 'Consistent daily energy, healthy digestion, stable well-being, and long-term weight maintenance without rebounds.'
      },
      {
        id: 'gain',
        title: 'Lean Muscle Gain',
        badge: 'Surplus + Protein',
        icon: TrendingUp,
        color: 'amber',
        text: 'Increased portion sizes using complex carbs, complete protein, and healthy fats to support muscle growth without excess fat gain.'
      }
    ],
    principlesHeading: '5 Core Principles',
    principles: [
      {
        num: 1,
        title: 'Meal timing aligned with your body clock',
        icon: Clock,
        summary: '4–5 scheduled meals without skipping stabilize energy and prevent late-evening overeating.',
        points: [
          'Breakfast: 06:00 – 09:00 (within 2 hours of waking up — never skip breakfast).',
          'Mid-morning snack: 09:00 – 11:00 (fruit, berries, fermented dairy, or nuts).',
          'Lunch: 12:00 – 14:00 (main intake of complex carbs, protein, and vegetables).',
          'Afternoon snack (if needed): 15:00 – 17:00.',
          'Dinner: 17:00 – 20:00 (strictly 3–4 hours before sleep — light protein with vegetables).'
        ]
      },
      {
        num: 2,
        title: 'Hydration & Beverages',
        icon: Droplets,
        summary: 'Plain water supports metabolism and prevents false hunger signals.',
        points: [
          'Daily target: 1.5 – 2 liters of still room-temperature water (approx. 30 ml per 1 kg of ideal body weight), sipped in 200–300 ml portions.',
          'In colder months, herbal teas (mint, chamomile, lemon balm, ginger — avoid linden and rosehip) may count toward fluid intake.',
          'Black/green tea, coffee, soups, and other drinks do not count toward your daily water goal.',
          'Brewed tea and natural coffee are allowed unsweetened (max 2 cups/day; avoid instant coffee). Ideally offset each cup of tea or coffee with 2 cups of water.'
        ]
      },
      {
        num: 3,
        title: 'Healthy fats & cooking methods',
        icon: Flame,
        summary: 'Quality fats are essential for fat-soluble vitamin absorption and lasting satiety.',
        points: [
          'Daily fat allowance: 1 tsp butter and 1–2 tbsp unrefined vegetable oil for salads.',
          'Use clarified butter (ghee) instead of seed/vegetable oils for frying or sautéing.',
          'Preferred cooking methods: steaming, stewing, baking, boiling, or grilling.',
          'When making meat broths, discard the first broth after 15–20 minutes of boiling.'
        ]
      },
      {
        num: 4,
        title: 'Core foods: protein, whole grains & dairy',
        icon: CheckCircle2,
        summary: 'Balanced nutrients supply essential amino acids, fiber, and Omega-3 fatty acids.',
        points: [
          'Meat & poultry: lean cuts (turkey, chicken, beef, veal, rabbit) with skin and visible fat removed. Avoid pork.',
          'Fish & seafood: all varieties, especially fatty sea fish (salmon, mackerel, trout) for Omega-3.',
          'Grains: whole grains only (buckwheat, steel-cut/rolled oats — not instant flakes, brown rice, bulgur, barley, lentils). Soaking before cooking saves time and preserves nutrients.',
          'Moderate-fat dairy: cottage cheese up to 9%, sour cream up to 20%, kefir up to 2.5%, natural unsweetened yogurt up to 4.5%, any cheese. Avoid 0% fat-free dairy.'
        ]
      },
      {
        num: 5,
        title: 'Portion control, salt & activity',
        icon: Scale,
        summary: 'Measuring cooked portions ensures you stay within your personalized macro targets.',
        points: [
          'All weights in the menu builder refer to COOKED food. Eating slightly less is fine, but do not exceed the listed portion.',
          'Salt: up to 5 g/day (less than 1 tsp); use hot spices moderately to avoid irritating digestion or stimulating appetite.',
          'Avoid lying down for at least 30 minutes after eating and maintain moderate physical activity throughout the day.',
          'Once a week, a light fasting day (especially after festive meals or overeating) helps gently reset digestion.'
        ]
      }
    ],
    excludedTitle: 'Strictly Excluded Foods',
    excludedDesc: 'These foods cause water retention, blood sugar spikes, and stall fat loss:',
    excludedItems: [
      'Sugar, fructose, and artificial sweeteners',
      'Sausages, hot dogs, ham, bacon, and processed deli meats',
      'Salted and smoked fish, herring, dried squid',
      'Mayonnaise and store-bought sauces with sugar or trans fats',
      'Sugary sodas, packaged juices, kvass, and beer (including non-alcoholic)',
      'Chips, salted crackers, roasted sunflower seeds, and fast food',
      'Pork and fatty cuts of meat'
    ],
    limitedTitle: 'Portion-Controlled Foods',
    limitedItems: [
      'High-glycemic sweet fruits: bananas, grapes, mango, watermelon, melon (eat only in the first half of the day)',
      'Potatoes and durum wheat pasta (strictly within your lunch portion)',
      'Nuts (almonds, walnuts, hazelnuts) and dried fruits',
      'Whole-grain bread and honey (strictly within the specified weight)'
    ],
    stabilizeTitle: 'How to maintain your weight after reaching your goal',
    stabilizePrefix: 'Once you reach your target weight, switch your goal in the ',
    stabilizeProfile: 'Profile',
    stabilizeMiddle: ' tab to ',
    stabilizeGoal: 'Maintenance',
    stabilizeSuffix:
      '. The app will smoothly recalculate portion sizes for maintenance calories while keeping your routine and favorite meals without rebound weight gain. Once every 1–2 weeks during maintenance, 1 free meal (cheat meal) is acceptable.'
  }
};

export default function RulesView() {
  const { language } = useLanguage();
  const [openIndex, setOpenIndex] = useState(null);
  const content = RULES_CONTENT[language] || RULES_CONTENT.ru;

  return (
    <div className="space-y-4 pb-24">
      {/* 1. Вводная карточка: зачем нужна эта система питания */}
      <div className="bg-linear-to-br from-slate-900 via-slate-800 to-emerald-950 text-white rounded-3xl p-5 shadow-xl border border-slate-800 space-y-3">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-400/25 px-3 py-1 rounded-xl">
          <BookOpen className="w-3.5 h-3.5" /> {content.introBadge}
        </div>
        <h2 className="text-xl font-extrabold tracking-tight leading-snug">
          {content.introTitle}
        </h2>
        <p className="text-xs text-slate-300 leading-relaxed">
          {content.introText}
        </p>
      </div>

      {/* 2. Три цели: похудение, здоровье, набор массы */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
          {content.goalsHeading}
        </h3>
        {content.goals.map((goal) => {
          const Icon = goal.icon;
          const badgeColors = {
            emerald: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60',
            sky: 'bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800/60',
            amber: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
          };
          const iconColors = {
            emerald: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400',
            sky: 'bg-sky-100 dark:bg-sky-950/70 text-sky-700 dark:text-sky-400',
            amber: 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400'
          };

          return (
            <div
              key={goal.id}
              className="tap-spring bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className={`w-9 h-9 rounded-2xl flex items-center justify-center ${iconColors[goal.color]}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-sm">{goal.title}</div>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border ${badgeColors[goal.color]}`}>
                  {goal.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{goal.text}</p>
            </div>
          );
        })}
      </div>

      {/* 3. 5 главных принципов питания (плавный аккордеон) */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 px-1">
          {content.principlesHeading}
        </h3>
        {content.principles.map((item, idx) => {
          const Icon = item.icon;
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.num}
              className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-200 hover:shadow-md"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="tap-spring w-full p-4 flex items-start justify-between gap-3 text-left"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 border border-emerald-200/70 dark:border-emerald-800/60">
                    {item.num}
                  </div>
                  <div>
                    <div className="font-bold text-slate-900 dark:text-slate-100 text-sm flex items-center gap-1.5">
                      <span>{item.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-snug">{item.summary}</p>
                  </div>
                </div>
                <ChevronDown
                  className={`w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-1 transition-transform duration-300 ${
                    isOpen ? 'rotate-180 text-emerald-600 dark:text-emerald-400' : ''
                  }`}
                />
              </button>

              <div className={`accordion-grid ${isOpen ? 'is-open' : ''}`}>
                <div className="accordion-inner">
                  <div className="px-4 pb-4 pt-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/50 space-y-2">
                    {item.points.map((pt, pIdx) => (
                      <div key={pIdx} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                        <Icon className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                        <span>{pt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 4. Что исключаем полностью */}
      <div className="bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200/80 dark:border-rose-900/60 rounded-3xl p-4 space-y-2.5 transition-colors">
        <div className="flex items-center gap-2 font-bold text-rose-950 dark:text-rose-200 text-sm">
          <Ban className="w-4 h-4 text-rose-600 dark:text-rose-400" /> {content.excludedTitle}
        </div>
        <p className="text-[11px] text-rose-800/80 dark:text-rose-300/80">
          {content.excludedDesc}
        </p>
        <ul className="space-y-1.5">
          {content.excludedItems.map((ex, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-rose-950 dark:text-rose-200">
              <span className="text-rose-500 dark:text-rose-400 font-bold">•</span>
              <span>{ex}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 5. Что употребляем умеренно */}
      <div className="bg-amber-50/70 dark:bg-amber-950/40 border border-amber-200/80 dark:border-amber-900/60 rounded-3xl p-4 space-y-2.5 transition-colors">
        <div className="flex items-center gap-2 font-bold text-amber-950 dark:text-amber-200 text-sm">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400" /> {content.limitedTitle}
        </div>
        <ul className="space-y-1.5">
          {content.limitedItems.map((lim, i) => (
            <li key={i} className="flex items-start gap-2 text-xs text-amber-950 dark:text-amber-200">
              <span className="text-amber-600 dark:text-amber-400 font-bold">•</span>
              <span>{lim}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 6. Закрепление результата (стабилизация) */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-4 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-2 transition-colors">
        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100 text-sm">
          <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" /> {content.stabilizeTitle}
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {content.stabilizePrefix}
          <b>{content.stabilizeProfile}</b>
          {content.stabilizeMiddle}
          <b>{content.stabilizeGoal}</b>
          {content.stabilizeSuffix}
        </p>
      </div>
    </div>
  );
}
