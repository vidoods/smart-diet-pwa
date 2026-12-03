import { useState, useEffect } from 'react';

const dictCache = {};

async function loadDict(lang) {
  if (!lang || lang === 'ru') return null;
  if (dictCache[lang]) return dictCache[lang];

  try {
    let mod;
    if (lang === 'uk') {
      mod = await import('./uk.js');
    } else if (lang === 'en') {
      mod = await import('./en.js');
    }
    if (mod?.default) {
      dictCache[lang] = mod.default;
      return mod.default;
    }
  } catch (err) {
    console.error(`Failed to load menu translations for "${lang}":`, err);
  }
  return null;
}

export function useMenuTranslations(language) {
  const [dict, setDict] = useState(() => (language === 'ru' ? null : dictCache[language] || null));

  useEffect(() => {
    let active = true;
    if (language === 'ru') {
      setDict(null);
      return;
    }
    if (dictCache[language]) {
      setDict(dictCache[language]);
      return;
    }
    loadDict(language).then((loaded) => {
      if (active) setDict(loaded);
    });
    return () => {
      active = false;
    };
  }, [language]);

  const translateDish = (dish) => {
    if (!dish) return dish;
    if (!dict || language === 'ru') return dish;
    const tr = dict.dishes?.[dish.id];
    if (!tr) return dish;
    return {
      ...dish,
      title: tr.title || dish.title,
      composition: tr.composition !== undefined ? tr.composition : dish.composition
    };
  };

  const translateCategory = (category) => {
    if (!category || !dict || language === 'ru') return category;
    return dict.categories?.[category.trim()] || category;
  };

  const translateProduct = (product) => {
    if (!product || !dict || language === 'ru') return product;
    return dict.products?.[product.trim()] || product;
  };

  const translateUnit = (unit) => {
    if (!unit || !dict || language === 'ru') return unit;
    return dict.units?.[unit.trim()] || unit;
  };

  return {
    translateDish,
    translateCategory,
    translateProduct,
    translateUnit
  };
}
