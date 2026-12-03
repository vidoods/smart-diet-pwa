// Константа-маркер для проверки, заполнен ли профиль у пользователя
export function isProfileComplete(profile) {
  if (!profile) return false;
  return Boolean(
    profile.name?.trim() &&
    (profile.gender === 'male' || profile.gender === 'female') &&
    Number(profile.age) > 0 &&
    Number(profile.height) > 0 &&
    Number(profile.weight) > 0 &&
    profile.activity &&
    profile.goal
  );
}

// Шаблон пустой формы для первичного заполнения новым пользователем
export const EMPTY_PROFILE_FORM = {
  name: '',
  gender: 'male',
  age: '',
  height: '',
  weight: '',
  activity: 'light',
  goal: 'loss'
};

const ACTIVITY_MULTIPLIERS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  high: 1.725
};

const GOAL_FACTORS = {
  loss: 0.6065,
  maintain: 0.85,
  gain: 1.0
};

export function calculateProfileMetrics(profile, baseKcal = 1450) {
  if (!isProfileComplete(profile)) {
    return null;
  }

  const gender = profile.gender;
  const age = Number(profile.age);
  const height = Number(profile.height);
  const weight = Number(profile.weight);
  const activity = profile.activity;
  const goal = profile.goal;

  const bmi = Number((weight / Math.pow(height / 100, 2)).toFixed(1));
  const bmr = Math.round(10 * weight + 6.25 * height - 5 * age + (gender === 'male' ? 5 : -161));
  const tdee = Math.round(bmr * (ACTIVITY_MULTIPLIERS[activity] || 1.375));

  // Клинический предохранитель: не ниже 1400 ккал для мужчин и 1200 ккал для женщин
  const minKcal = gender === 'male' ? 1400 : 1200;
  const targetKcal = Math.round(Math.max(minKcal, tdee * (GOAL_FACTORS[goal] || 0.6065)));

  // Эталонная база рецептов в Google Таблице (по умолчанию 1450 ккал, K = 1.00)
  const safeBase = Number(baseKcal) > 0 ? Number(baseKcal) : 1450;
  const scale = targetKcal / safeBase;

  return { bmi, bmr, tdee, targetKcal, scale };
}

// Динамически пересчитывает граммовки внутри текста блюда с округлением до 5 г/мл
export function scaleTextWeights(text, scale) {
  if (!text || !scale) return text || '';
  return text.replace(/(\d+)\s*(г|гр|мл|g|ml)(?=$|[\s,.;:)!?–—-])/gi, (_, num, unit) => {
    const raw = Number(num) * scale;
    const rounded = Math.max(5, Math.round(raw / 5) * 5);
    return `${rounded} ${unit}`;
  });
}

export function scaleMacros(item, scale) {
  if (!item || !scale) return { kcal: 0, protein: 0, fat: 0, carbs: 0 };
  return {
    kcal: Math.round((item.kcal || 0) * scale),
    protein: Math.round((item.protein || 0) * scale),
    fat: Math.round((item.fat || 0) * scale),
    carbs: Math.round((item.carbs || 0) * scale)
  };
}

function guessIngredientCategory(name = '') {
  const lower = name.toLowerCase();
  if (/яйц|моцарелл|сыр|сметан|кефир|ряженк|творог|молок|йогурт/.test(lower)) {
    return 'Яйца и молочное';
  }
  if (/мясо|мяса|куриц|индейк|говядин|птиц|рыб/.test(lower)) {
    return /рыб/.test(lower) && !/мяс/.test(lower) ? 'Рыба и морепродукты' : 'Мясо и птица';
  }
  if (/хлеб|лаваш|круп|каш|овсян|греч/.test(lower)) {
    return 'Крупы и хлеб';
  }
  if (/овощ|винегрет|капуст|фрукт|ягод|помидор|огур|зелен|салат/.test(lower)) {
    return 'Овощи и зелень';
  }
  if (/чай|кофе|масл|орех|мёд|мед/.test(lower)) {
    return 'Бакалея и масла';
  }
  return 'Прочее';
}

function normalizeAmountAndUnit(rawNumStr, rawUnit) {
  const num = Number(String(rawNumStr).replace(',', '.'));
  const u = (rawUnit || '').toLowerCase();
  if (u.startsWith('кг')) {
    return { amount: Math.round(num * 1000), unit: 'г' };
  }
  if (u.startsWith('л') || u.startsWith('литр')) {
    return { amount: Math.round(num * 1000), unit: 'мл' };
  }
  if (u.startsWith('мл')) {
    return { amount: num, unit: 'мл' };
  }
  if (u.startsWith('шт')) {
    return { amount: num, unit: 'шт.' };
  }
  if (u.startsWith('чаш')) {
    return { amount: num, unit: 'чаш.' };
  }
  if (u.startsWith('кус')) {
    return { amount: num, unit: 'кус.' };
  }
  return { amount: num, unit: 'г' };
}

function parseAmountRange(str) {
  const m = str.match(/(\d+(?:[.,]\d+)?)\s*[–—-]\s*(\d+(?:[.,]\d+)?)/);
  if (m) {
    const a = Number(m[1].replace(',', '.'));
    const b = Number(m[2].replace(',', '.'));
    return (a + b) / 2;
  }
  const single = str.match(/(\d+(?:[.,]\d+)?)/);
  return single ? Number(single[1].replace(',', '.')) : 0;
}

function capitalizeFirst(str) {
  const trimmed = str.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * Извлекает список продуктов из текстового описания разгрузочного дня,
 * если в Google Таблице для него не заданы отдельные строки ингредиентов.
 */
export function extractFastingDayIngredients(fastDay) {
  if (!fastDay?.title) return [];

  // 1. Разбиваем по ';' (основные блоки дня или приёмы пищи)
  const majorChunks = fastDay.title
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const results = [];

  majorChunks.forEach((chunk) => {
    // Убираем префиксы приёмов пищи ("Завтрак:", "Перекусы в течение дня:")
    const cleanedChunk = chunk
      .replace(/^(завтрак|второй завтрак|обед|ужин|перекусы(?:\s+в\s+течение\s+дня)?)\s*:\s*/i, '')
      .trim();

    // Случай А: блок с итогом в скобках, например "(всего 350–750 г)" или "(всего 0,6–0,9 кг)"
    const totalMatch = cleanedChunk.match(/\(всего\s+([\d.,]+(?:\s*[–—-]\s*[\d.,]+)?)\s*(кг|г|гр|мл|л|шт\.?)\)/i);
    if (totalMatch) {
      const avgNum = parseAmountRange(totalMatch[1]);
      const { amount, unit } = normalizeAmountAndUnit(avgNum, totalMatch[2]);
      let name = cleanedChunk
        .replace(/\(всего[^)]*\)/gi, '')
        .replace(/^по\s+[\d.,]+(?:\s*[–—-]\s*[\d.,]+)?\s*(?:кг|г|гр|мл|л|шт\.?)\s+/i, '')
        .replace(/\d+\s*раз[а]?\s+в\s+день/gi, '')
        .replace(/\((?:тушеных|на\s+гриле|отварных|запеченных)[^)]*\)/gi, '')
        .replace(/сырых\s+или\s+в\s+термической\s+обработке\s*/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
      // Нормализуем родительный падеж для частых слов
      name = name
        .replace(/^мяса\b/i, 'мясо')
        .replace(/^нежирного\s+отварного\s+мяса\b/i, 'нежирное мясо')
        .replace(/^отварной\s+рыбы\b/i, 'рыба')
        .replace(/^овощей\b/i, 'овощи')
        .replace(/^морской\s+капусты\b/i, 'морская капуста');

      if (name && amount > 0) {
        results.push({
          product: capitalizeFirst(name),
          amount,
          unit,
          category: guessIngredientCategory(name)
        });
      }
      return;
    }

    // Случай Б: перечисления через запятую или " и " (не внутри скобок)
    const subItems = cleanedChunk
      .split(/\s*,\s*|\s+и\s+(?=\d)/i)
      .map((s) => s.trim())
      .filter(Boolean);

    subItems.forEach((part) => {
      // Убираем вводные фразы вроде "в течение дня употребить", "также можно съесть"
      const cleanPart = part
        .replace(/^(?:в\s+течение\s+дня\s+употребить|также\s+можно\s+съесть|до)\s+/i, '')
        .trim();

      // Если в скобках указан точный вес, например "1 кусочек ц/з хлеба (35 г)" -> берём 35 г
      const parenWeight = cleanPart.match(/\((\d+(?:[.,]\d+)?)\s*(г|гр|мл|кг)\)/i);
      if (parenWeight) {
        const { amount, unit } = normalizeAmountAndUnit(parenWeight[1], parenWeight[2]);
        let name = cleanPart
          .replace(/\([^)]*\)/g, '')
          .replace(/^\d+(?:[.,]\d+)?\s*(?:кусоч(?:ек|ка|ков)|шт\.?)\s+/i, '')
          .replace(/^ц\/з\s+хлеба$/i, 'Хлеб ц/з')
          .trim();
        if (name && amount > 0) {
          results.push({
            product: capitalizeFirst(name),
            amount,
            unit,
            category: guessIngredientCategory(name)
          });
        }
        return;
      }

      // Формат "Продукт — 270 г" или "Продукт — 2 шт."
      const dashMatch = cleanPart.match(/^(.+?)\s*[—–-]\s*(\d+(?:[.,]\d+)?(?:\s*[–—-]\s*\d+(?:[.,]\d+)?)?)\s*(кг|г|гр|мл|литра?|л|шт\.?|чашк[аи]?|кусоч(?:ек|ка|ков))/i);
      if (dashMatch) {
        const avgNum = parseAmountRange(dashMatch[2]);
        const { amount, unit } = normalizeAmountAndUnit(avgNum, dashMatch[3]);
        const name = dashMatch[1].trim();
        if (name && amount > 0) {
          results.push({
            product: capitalizeFirst(name),
            amount,
            unit,
            category: guessIngredientCategory(name)
          });
        }
        return;
      }

      // Формат "1 кг овощей", "2–3 куриных яйца", "1 литра кефира или ряженки"
      const prefixMatch = cleanPart.match(/^(\d+(?:[.,]\d+)?(?:\s*[–—-]\s*\d+(?:[.,]\d+)?)?)\s*(кг|г|гр|мл|литра?|л|шт\.?|чашк[аи]?|кусоч(?:ек|ка|ков))?\s+(.+)$/i);
      if (prefixMatch) {
        const avgNum = parseAmountRange(prefixMatch[1]);
        const rawUnit = prefixMatch[2] || 'шт.';
        const { amount, unit } = normalizeAmountAndUnit(avgNum, rawUnit);
        let name = prefixMatch[3]
          .trim()
          .replace(/^куриных\s+яйца$/i, 'яйца куриные')
          .replace(/^ягод$/i, 'ягоды')
          .replace(/^овощей$/i, 'овощи')
          .replace(/^нежирного\s+мяса$/i, 'нежирное мясо')
          .replace(/^кефира\s+или\s+ряженки$/i, 'кефир или ряженка');
        if (name && amount > 0) {
          results.push({
            product: capitalizeFirst(name),
            amount,
            unit,
            category: guessIngredientCategory(name)
          });
        }
      }
    });
  });

  return results;
}

// Базовый справочник сырых продуктов для разгрузочных дней (на эталон 1450 ккал),
// используется, если в Google Таблице ещё не заведены строки для "Разгрузочный день"
const DEFAULT_FAST_DAY_INGREDIENTS = {
  1: [
    { product: 'Говядина или куриное филе (сырое)', amount: 360, unit: 'г', category: 'Мясо и птица' },
    { product: 'Свёкла', amount: 130, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Картофель', amount: 90, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Морковь', amount: 60, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Огурцы солёные', amount: 60, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Горошек зелёный консервированный', amount: 40, unit: 'г', category: 'Бакалея и масла' },
    { product: 'Лук репчатый', amount: 20, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Масло растительное', amount: 10, unit: 'г', category: 'Бакалея и масла' },
    { product: 'Сыр Моцарелла', amount: 120, unit: 'г', category: 'Яйца и молочное' },
    { product: 'Сметана', amount: 20, unit: 'г', category: 'Яйца и молочное' }
  ],
  2: [
    { product: 'Куриное филе / индейка (сырое)', amount: 350, unit: 'г', category: 'Мясо и птица' },
    { product: 'Филе белой рыбы (сырое)', amount: 350, unit: 'г', category: 'Рыба и морепродукты' },
    { product: 'Огурцы', amount: 250, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Помидоры', amount: 250, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Капуста / брокколи', amount: 250, unit: 'г', category: 'Овощи и зелень' }
  ],
  3: [
    { product: 'Куриное филе или филе белой рыбы (сырое)', amount: 700, unit: 'г', category: 'Мясо и птица' },
    { product: 'Морская капуста', amount: 750, unit: 'г', category: 'Овощи и зелень' }
  ],
  4: [
    { product: 'Яйца куриные', amount: 6, unit: 'шт.', category: 'Яйца и молочное' },
    { product: 'Кефир или ряженка', amount: 1000, unit: 'мл', category: 'Яйца и молочное' },
    { product: 'Огурцы', amount: 250, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Помидоры', amount: 250, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Фрукты сезонные', amount: 200, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Хлеб цельнозерновой', amount: 35, unit: 'г', category: 'Крупы и хлеб' }
  ],
  5: [
    { product: 'Огурцы', amount: 350, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Помидоры', amount: 350, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Перец сладкий / зелень', amount: 300, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Яйца куриные', amount: 3, unit: 'шт.', category: 'Яйца и молочное' },
    { product: 'Ягоды', amount: 200, unit: 'г', category: 'Овощи и зелень' },
    { product: 'Куриное филе / индейка (сырое)', amount: 270, unit: 'г', category: 'Мясо и птица' },
    { product: 'Хлеб цельнозерновой', amount: 35, unit: 'г', category: 'Крупы и хлеб' }
  ]
};

// Сборка и умное округление общего списка покупок (на 1 человека или всю семью)
  export function buildGroceryList(allIngredients, participants, days = 3, baseKcal = 1450, fastDays = []) {
    const map = new Map();

    const addIngredientToMap = (ing, scale) => {
      const key = `${ing.product}__${ing.unit}`;
      const existing = map.get(key) || {
        key,
        product: ing.product,
        unit: ing.unit,
        category: ing.category || 'Прочее',
        rawTotal: 0
      };
      existing.rawTotal += ing.amount * scale * days;
      map.set(key, existing);
    };

    participants.forEach((person) => {
      const metrics = calculateProfileMetrics(person.profile, baseKcal);
      if (!metrics) return;

      const { scale } = metrics;

      if (person.selected?.mode === 'fasting') {
        const fastNum = Number(person.selected?.fastDay || fastDays[0]?.number || 1);
        const explicitFastIngs = allIngredients.filter(
          (ing) => ing.mealType === 'Разгрузочный день' && Number(ing.mealNumber) === fastNum
        );

        if (explicitFastIngs.length > 0) {
          explicitFastIngs.forEach((ing) => addIngredientToMap(ing, scale));
        } else if (DEFAULT_FAST_DAY_INGREDIENTS[fastNum]) {
          const proteinPref = person.selected?.fastDayProtein || 'meat'; // 'meat' | 'fish' | 'mix'
          let baseList = DEFAULT_FAST_DAY_INGREDIENTS[fastNum];

          // Для вариантов №2 и №3 фильтруем белок под выбор пользователя
          if (fastNum === 2 || fastNum === 3) {
            baseList = baseList.map((ing) => {
              const isMeatItem = /куриное\s+филе|индейка/i.test(ing.product) && !/рыб/i.test(ing.product);
              const isFishItem = /рыб/i.test(ing.product) && !/куриное|индейка/i.test(ing.product);
              const isBothItem = /куриное.*рыб|рыб.*куриное/i.test(ing.product);

              if (!isMeatItem && !isFishItem && !isBothItem) return ing;

              if (proteinPref === 'meat') {
                if (isFishItem) return null;
                if (isBothItem) return { ...ing, product: 'Куриное филе / индейка (сырое)' };
              } else if (proteinPref === 'fish') {
                if (isMeatItem) return null;
                if (isBothItem) return { ...ing, product: 'Филе белой рыбы (сырое)', category: 'Рыба и морепродукты' };
              }
              // 'mix' — оставляем оба (для варианта №2) или оригинал (для №3)
              return ing;
            }).filter(Boolean);
          }

          baseList.forEach((ing) => addIngredientToMap(ing, scale));
        } else {
          const fd = fastDays.find((d) => Number(d.number) === fastNum) || fastDays[0];
          extractFastingDayIngredients(fd).forEach((ing) => addIngredientToMap(ing, scale));
        }
        return;
      }

      const selectedMeals = [
        { type: 'Завтрак', num: person.selected?.breakfast },
        { type: 'Второй завтрак', num: person.selected?.secondBreakfast },
        { type: 'Обед', num: person.selected?.lunch },
        { type: 'Ужин', num: person.selected?.dinner }
      ].filter((m) => m.num);

      selectedMeals.forEach(({ type, num }) => {
        const matched = allIngredients.filter(
          (ing) => ing.mealType === type && Number(ing.mealNumber) === Number(num)
        );
        matched.forEach((ing) => addIngredientToMap(ing, scale));
      });
    });

    return Array.from(map.values())
      .map((item) => {
        const u = item.unit.toLowerCase();
        const isPiece = u.includes('шт') || u.includes('чаш') || u.includes('кус');
        const finalAmount = isPiece
          ? Math.max(1, Math.round(item.rawTotal))
          : Math.max(5, Math.round(item.rawTotal / 5) * 5);
        return { ...item, amount: finalAmount };
      })
      .sort((a, b) => a.category.localeCompare(b.category, 'ru'));
  }