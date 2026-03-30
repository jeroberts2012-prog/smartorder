'use client';

export default function SmartSwap({ swap }) {
  if (!swap) return null;

  const { instead, tryThis, calorieSavings, proteinMaintained } = swap;

  return (
    <div className="mt-6 rounded-2xl border-2 border-amber-200 bg-amber-50 p-5 fade-in">
      <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wide mb-3">
        Smart Swap
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-3 items-center">
        {/* Instead of */}
        <div className="bg-white rounded-xl border border-red-100 p-3">
          <p className="text-xs text-red-400 font-medium uppercase tracking-wide mb-1">Instead of</p>
          <p className="font-semibold text-stone-800 text-sm">{instead.name}</p>
          <div className="flex gap-3 mt-2 text-xs text-stone-500">
            <span className="text-red-600 font-bold">{instead.calories} cal</span>
            <span>{instead.protein}g protein</span>
            <span>{instead.fat}g fat</span>
          </div>
        </div>

        {/* Arrow */}
        <div className="text-amber-500 text-2xl text-center hidden sm:block">→</div>
        <div className="text-amber-500 text-2xl text-center sm:hidden">↓</div>

        {/* Try this */}
        <div className="bg-white rounded-xl border border-emerald-100 p-3">
          <p className="text-xs text-emerald-600 font-medium uppercase tracking-wide mb-1">Try this</p>
          <p className="font-semibold text-stone-800 text-sm">{tryThis.name}</p>
          <div className="flex gap-3 mt-2 text-xs text-stone-500">
            <span className="text-emerald-600 font-bold">{tryThis.calories} cal</span>
            <span>{tryThis.protein}g protein</span>
            <span>{tryThis.fat}g fat</span>
          </div>
        </div>
      </div>

      {/* Savings callout */}
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="text-sm font-semibold text-amber-800 bg-amber-100 rounded-lg px-3 py-1">
          Saves ~{calorieSavings} calories
        </span>
        {proteinMaintained && (
          <span className="text-sm font-semibold text-emerald-700 bg-emerald-100 rounded-lg px-3 py-1">
            Protein stays high
          </span>
        )}
      </div>
    </div>
  );
}
