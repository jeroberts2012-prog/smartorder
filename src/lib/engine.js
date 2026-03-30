import { getRestaurantData } from './data/index.js';

// ---------------------------------------------------------------------------
// Mood / category matching
// ---------------------------------------------------------------------------
const CATEGORY_ALIASES = {
  chicken:   ['chicken', 'nugget', 'strip', 'tender', 'wing', 'chick', 'poultry'],
  burger:    ['burger', 'whopper', 'double', 'cheeseburger', 'hamburger', 'beef'],
  salad:     ['salad', 'greens', 'lettuce', 'light', 'fresh'],
  wrap:      ['wrap', 'burrito', 'tortilla'],
  seafood:   ['fish', 'salmon', 'shrimp', 'seafood', 'filet'],
  wings:     ['wing', 'wings', 'bone-in', 'boneless'],
  steak:     ['steak', 'sirloin', 'beef'],
  tacos:     ['taco', 'tacos'],
  bowl:      ['bowl'],
  pasta:     ['pasta', 'noodle'],
  soup:      ['soup', 'chili'],
  sandwich:  ['sandwich', 'club', 'sub'],
  vegetarian:['veggie', 'vegetarian', 'plant', 'cauliflower'],
};

function matchesMood(item, mood) {
  if (!mood || mood.trim() === '') return true;

  const terms = mood.toLowerCase().trim().split(/\s+/);

  for (const term of terms) {
    const itemText = `${item.item} ${item.category}`.toLowerCase();
    if (itemText.includes(term)) return true;

    for (const [cat, aliases] of Object.entries(CATEGORY_ALIASES)) {
      const termMatchesCat = aliases.some(a => a.includes(term) || term.includes(a));
      if (termMatchesCat && item.category === cat) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------------------
// Grilled-swap variant generator
// Only two variants: original and grilled-swap (if fried).
// No-bun / no-sauce are surfaced as calorie tips on the card, NOT as separate ranked items.
// ---------------------------------------------------------------------------
function generateVariants(item) {
  const base = {
    ...item,
    displayName: item.item,
    modifications: [],
    adjustedCalories: item.calories,
    adjustedProtein:  item.protein,
    adjustedFat:      item.fat,
    adjustedCarbs:    item.carbs,
    variationType: 'original',
  };

  const variants = [base];

  if (item.is_fried) {
    variants.push({
      ...base,
      displayName: `${item.item} — Grilled`,
      is_fried: false,
      adjustedCalories: Math.round(Math.max(item.calories * 0.78, item.calories - 130)),
      adjustedFat:      Math.round(Math.max(item.fat * 0.55, item.fat - 10)),
      modifications: ['Ask to make it grilled instead of fried'],
      variationType: 'grilled_swap',
    });
  }

  return variants;
}

// ---------------------------------------------------------------------------
// Calorie tips (shown on the card as smart suggestions, not ranked separately)
// ---------------------------------------------------------------------------
function buildCalorieTips(item) {
  const tips = [];
  if (item.has_bun) {
    tips.push({ label: 'Skip the bun', caloriesSaved: 130, detail: 'lettuce wrap or bowl style' });
  }
  if (item.sauce_options && item.sauce_options.length > 0) {
    const lightestSauce = item.sauce_options.reduce((a, b) => a.calories < b.calories ? a : b);
    const heaviestSauce = item.sauce_options.reduce((a, b) => a.calories > b.calories ? a : b);
    if (heaviestSauce.calories > 100) {
      tips.push({
        label: `Light sauce tip`,
        detail: `${lightestSauce.name} (${lightestSauce.calories} cal) vs ${heaviestSauce.name} (${heaviestSauce.calories} cal) — a ${heaviestSauce.calories - lightestSauce.calories} cal swing`,
      });
    }
  }
  return tips;
}

// ---------------------------------------------------------------------------
// Scoring — rewards protein density and grilling, penalizes fried & calorie-dense
// The "original" item gets a modest bonus to keep practical options competitive
// ---------------------------------------------------------------------------
function scoreVariant(v, goal) {
  const cal     = v.adjustedCalories;
  const protein = v.adjustedProtein;
  const fat     = v.adjustedFat;

  let score = (protein * 2) - (cal / 10) - (fat / 2);

  if (!v.is_fried) score += 10;
  if (v.is_fried)  score -= 12;

  // Bonus for being a "real" menu item (keeps practical items competitive)
  if (v.variationType === 'original')     score += 6;
  if (v.variationType === 'grilled_swap') score += 8;

  // Protein-to-calorie ratio bonus
  if (cal > 0 && protein / cal > 0.14) score += 5;

  // Goal bonuses
  if (goal === 'high-protein' && protein >= 30) score += 8;
  if (goal === 'low-carb'     && v.adjustedCarbs <= 20) score += 8;
  if (goal === 'filling'      && protein >= 25 && fat >= 10) score += 5;

  return Math.round(score * 10) / 10;
}

// ---------------------------------------------------------------------------
// Explanation generator
// ---------------------------------------------------------------------------
function generateExplanation(v, goal) {
  const reasons = [];
  const protein = v.adjustedProtein;
  const cal     = v.adjustedCalories;
  const proteinRatio = cal > 0 ? protein / cal : 0;

  if (!v.is_fried && v.category !== 'side' && v.category !== 'soup') reasons.push('Grilled protein');

  if (protein >= 45)       reasons.push(`Very high protein (${protein}g)`);
  else if (protein >= 30)  reasons.push(`High protein (${protein}g)`);
  else if (protein >= 20)  reasons.push(`Solid protein (${protein}g)`);

  if (proteinRatio > 0.20)      reasons.push('Excellent protein-per-calorie ratio');
  else if (proteinRatio > 0.14) reasons.push('Good protein-per-calorie ratio');

  if (v.adjustedCarbs <= 10 && goal !== 'low-carb') reasons.push('Very low carb');
  if (v.adjustedCarbs <= 20 && goal === 'low-carb')  reasons.push('Low carb — fits your goal');

  if (v.variationType === 'grilled_swap') reasons.push('Smart swap: ask for grilled');
  if (goal === 'filling' && protein >= 25) reasons.push('Filling and satisfying');
  if (v.is_combo) reasons.push('Full meal combo');

  // Warn about sauce if sauce_options include high-cal options
  if (v.sauce_options) {
    const maxSauceCal = Math.max(...v.sauce_options.map(s => s.calories));
    if (maxSauceCal >= 150) reasons.push(`Dressing can add up to ${maxSauceCal} cal — choose light`);
  }

  return reasons.slice(0, 3).join(' · ') || 'Fits within your calorie target';
}

// ---------------------------------------------------------------------------
// Smart Swap
// ---------------------------------------------------------------------------
function buildSmartSwap(menuItems, topResult, calorieLimit) {
  const highCalItems = menuItems
    .filter(i => i.is_main && i.calories > calorieLimit)
    .sort((a, b) => b.calories - a.calories);

  if (!highCalItems.length || !topResult) return null;

  const worst       = highCalItems[0];
  const calSavings  = worst.calories - topResult.adjustedCalories;
  if (calSavings < 150) return null;

  return {
    instead: { name: worst.item, calories: worst.calories, protein: worst.protein, fat: worst.fat },
    tryThis: { name: topResult.displayName, calories: topResult.adjustedCalories, protein: topResult.adjustedProtein, fat: topResult.adjustedFat },
    calorieSavings: calSavings,
    proteinMaintained: topResult.adjustedProtein >= worst.protein * 0.75,
  };
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------
export function getRecommendations({ restaurant, mood, calorieLimit, budget, goal, includesSide }) {
  const menuItems = getRestaurantData(restaurant);
  if (!menuItems || menuItems.length === 0) {
    return { results: [], sides: [], smartSwap: null };
  }

  const allSides = menuItems.filter(i => i.is_side);

  // Calculate minimum side calories (for entree+side mode filtering)
  const minSideCal = allSides.length > 0
    ? Math.min(...allSides.map(s => s.calories))
    : 0;

  // Generate variants for main items only
  let allVariants = menuItems
    .filter(i => i.is_main)
    .flatMap(generateVariants);

  // Mood filter (soft: fall back to all if too few matches)
  if (mood && mood.trim()) {
    const moodFiltered = allVariants.filter(v => matchesMood(v, mood));
    if (moodFiltered.length >= 2) allVariants = moodFiltered;
  }

  // Calorie filter
  // In entree+side mode, reserve room for the lightest possible side
  const effectiveLimit = includesSide ? calorieLimit - minSideCal : calorieLimit;
  let withinLimit = allVariants.filter(v => v.adjustedCalories <= effectiveLimit);

  // Budget filter (price is on the original item — grilled_swap shares parent price)
  if (budget && budget > 0) {
    withinLimit = withinLimit.filter(v => v.price == null || v.price <= budget);
  }

  // Score and sort
  const scored = withinLimit
    .map(v => ({ ...v, score: scoreVariant(v, goal) }))
    .sort((a, b) => b.score - a.score);

  // Deduplicate: keep only the best-scoring variant per base item
  const seenItems = new Set();
  const deduped   = [];
  for (const v of scored) {
    if (!seenItems.has(v.item)) {
      seenItems.add(v.item);
      deduped.push(v);
    }
  }

  // Attach explanations and calorie tips to all results (no top-N limit)
  const results = deduped.map(v => ({
    ...v,
    explanation:  generateExplanation(v, goal),
    calorieTips:  buildCalorieTips(v),
  }));

  const smartSwap = buildSmartSwap(menuItems, results[0] ?? null, calorieLimit);

  return { results, sides: allSides, smartSwap };
}
