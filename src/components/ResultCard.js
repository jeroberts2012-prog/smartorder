'use client';

import { useState } from 'react';

const RANK_RING = [
  'ring-2 ring-amber-400',
  'ring-1 ring-stone-300',
  '',
  '',
  '',
];

const RANK_BADGE = [
  { bg: 'bg-amber-400 text-white', label: '#1 Pick' },
  { bg: 'bg-stone-300 text-stone-700', label: '#2' },
  { bg: 'bg-stone-200 text-stone-600', label: '#3' },
  { bg: 'bg-stone-100 text-stone-500', label: '#4' },
  { bg: 'bg-stone-100 text-stone-500', label: '#5' },
];

function MacroBar({ label, value, unit, color, max }) {
  const pct = Math.min((value / max) * 100, 100);
  return (
    <div>
      <div className="flex justify-between text-xs text-stone-400 mb-0.5">
        <span>{label}</span>
        <span className="font-semibold text-stone-600">{value}{unit}</span>
      </div>
      <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color} transition-all duration-300`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export default function ResultCard({ result, rank, sides, includesSide }) {
  const {
    displayName,
    description,
    adjustedCalories,
    adjustedProtein,
    adjustedFat,
    adjustedCarbs,
    is_fried,
    modifications,
    explanation,
    calorieTips,
    sauce_options,
    price,
  } = result;

  const [selectedSauceIdx, setSelectedSauceIdx]   = useState(null); // null = no sauce selected
  const [selectedSideIdx,  setSelectedSideIdx]    = useState(null); // null = no side added

  // Live calorie calculation
  const sauceCal   = sauce_options && selectedSauceIdx !== null
    ? sauce_options[selectedSauceIdx].calories
    : 0;

  const selectedSide     = sides && selectedSideIdx !== null ? sides[selectedSideIdx] : null;
  const sideCal          = selectedSide ? selectedSide.calories : 0;
  const totalCalories    = adjustedCalories + sauceCal + sideCal;
  const totalProtein     = adjustedProtein  + (selectedSide?.protein ?? 0);
  const totalFat         = adjustedFat      + (selectedSide?.fat     ?? 0);
  const totalCarbs       = adjustedCarbs    + (selectedSide?.carbs   ?? 0);
  const totalPrice       = (price ?? 0) + (selectedSide?.price ?? 0);

  const isGrilled  = !is_fried;
  const badge      = RANK_BADGE[rank] ?? { bg: 'bg-stone-100 text-stone-400', label: `#${rank + 1}` };
  const ring       = RANK_RING[rank]  ?? '';

  return (
    <div className={`bg-white rounded-2xl border border-stone-200 p-5 shadow-sm hover:shadow-md transition-shadow fade-in ${ring}`}>

      {/* ── Header ── */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          {/* Badges */}
          <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badge.bg}`}>
              {badge.label}
            </span>
            {isGrilled && result.category !== 'side' && result.category !== 'soup' && (
              <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                Grilled
              </span>
            )}
            {is_fried && (
              <span className="text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
                Fried
              </span>
            )}
            {result.variationType === 'grilled_swap' && (
              <span className="text-xs font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                Smart Swap
              </span>
            )}
          </div>

          {/* Item name */}
          <h3 className="font-bold text-stone-800 text-[15px] leading-snug">{displayName}</h3>

          {/* Description */}
          {description && (
            <p className="text-xs text-stone-400 mt-1 leading-relaxed line-clamp-2">{description}</p>
          )}
        </div>

        {/* Calorie count + price */}
        <div className="text-right shrink-0">
          <div className={`text-2xl font-bold leading-none transition-all duration-200 ${sauceCal > 0 || sideCal > 0 ? 'text-orange-600' : 'text-stone-900'}`}>
            {totalCalories}
          </div>
          <div className="text-xs text-stone-400 mt-0.5">cal</div>
          {(sauceCal > 0 || sideCal > 0) && (
            <div className="text-[10px] text-stone-400 mt-0.5">base: {adjustedCalories}</div>
          )}
          {price != null && (
            <div className="text-sm font-semibold text-stone-500 mt-1">
              ${totalPrice.toFixed(2)}
            </div>
          )}
        </div>
      </div>

      {/* ── Macro bars ── */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        <MacroBar label="Protein" value={totalProtein} unit="g" color="bg-emerald-500" max={80} />
        <MacroBar label="Fat"     value={totalFat}     unit="g" color="bg-amber-400"   max={80} />
        <MacroBar label="Carbs"   value={totalCarbs}   unit="g" color="bg-sky-400"     max={120} />
      </div>

      {/* ── Explanation ── */}
      {explanation && (
        <p className="text-xs text-stone-500 leading-relaxed mb-3">{explanation}</p>
      )}

      {/* ── Sauce / Dressing dropdown ── */}
      {sauce_options && sauce_options.length > 0 && (
        <div className="mb-3">
          <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
            {result.category === 'salad' || result.category === 'side' ? 'Choose dressing' : 'Add sauce'}
            <span className="font-normal normal-case tracking-normal ml-1 text-stone-400">
              (changes calorie total)
            </span>
          </label>
          <select
            value={selectedSauceIdx ?? ''}
            onChange={e => setSelectedSauceIdx(e.target.value === '' ? null : parseInt(e.target.value))}
            className="w-full text-sm border border-stone-200 rounded-lg px-2.5 py-1.5 bg-white text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <option value="">— None selected —</option>
            {sauce_options.map((s, i) => (
              <option key={s.name} value={i}>
                {s.name}{s.calories > 0 ? ` (+${s.calories} cal)` : s.calories === 0 ? ' (0 cal)' : ''}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* ── Side picker (Entree + Side mode) ── */}
      {includesSide && sides && sides.length > 0 && (
        <div className="mb-3">
          <label className="block text-xs font-semibold text-stone-500 uppercase tracking-wide mb-1">
            Add a side
            <span className="font-normal normal-case tracking-normal ml-1 text-stone-400">
              (included in total)
            </span>
          </label>
          <select
            value={selectedSideIdx ?? ''}
            onChange={e => setSelectedSideIdx(e.target.value === '' ? null : parseInt(e.target.value))}
            className="w-full text-sm border border-stone-200 rounded-lg px-2.5 py-1.5 bg-white text-stone-700 focus:outline-none focus:ring-2 focus:ring-orange-300"
          >
            <option value="">— No side —</option>
            {sides.map((s, i) => (
              <option key={s.item} value={i}>
                {s.item} ({s.calories} cal)
              </option>
            ))}
          </select>
          {selectedSide && (
            <p className="text-xs text-stone-400 mt-1">
              {selectedSide.description ?? `${selectedSide.protein}g protein · ${selectedSide.fat}g fat · ${selectedSide.carbs}g carbs`}
            </p>
          )}
        </div>
      )}

      {/* ── Modifications (e.g. grilled swap instruction) ── */}
      {modifications && modifications.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2.5">
          {modifications.map(mod => (
            <span
              key={mod}
              className="text-xs bg-blue-50 text-blue-700 border border-blue-100 px-2 py-0.5 rounded-full"
            >
              {mod}
            </span>
          ))}
        </div>
      )}

      {/* ── Calorie tips ── */}
      {calorieTips && calorieTips.length > 0 && (
        <div className="border-t border-stone-100 pt-2.5 mt-2.5">
          <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-1.5">Save more</p>
          <div className="flex flex-col gap-1">
            {calorieTips.map(tip => (
              <div key={tip.label} className="flex items-start gap-1.5 text-xs text-stone-500">
                <span className="text-emerald-500 mt-0.5 shrink-0">↓</span>
                <span>
                  <strong className="text-stone-600">{tip.label}</strong>
                  {tip.caloriesSaved ? <span className="text-emerald-600 font-semibold ml-1">−{tip.caloriesSaved} cal</span> : null}
                  {tip.detail ? <span className="text-stone-400 ml-1">({tip.detail})</span> : null}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
