'use client';

import { useState, useCallback } from 'react';
import ResultCard from '@/components/ResultCard';
import SmartSwap  from '@/components/SmartSwap';

const RESTAURANTS = [
  { id: 'chick-fil-a',        name: "Chick-fil-A" },
  { id: 'chipotle',           name: 'Chipotle' },
  { id: 'mcdonalds',          name: "McDonald's" },
  { id: 'wendys',             name: "Wendy's" },
  { id: 'burger-king',        name: 'Burger King' },
  { id: 'buffalo-wild-wings', name: 'Buffalo Wild Wings' },
  { id: 'applebees',          name: "Applebee's" },
  { id: 'cheesecake-factory', name: 'The Cheesecake Factory' },
  { id: 'glory-days',         name: 'Glory Days Grill' },
];

const CALORIE_PRESETS = [500, 600, 800, 1000, 1500, 2000];
const BUDGET_PRESETS  = [10, 15, 20, 30];

const GOALS = [
  { id: '',             label: 'No preference' },
  { id: 'high-protein', label: 'High protein' },
  { id: 'low-carb',     label: 'Low carb' },
  { id: 'filling',      label: 'Filling & satisfying' },
];

const MOOD_SUGGESTIONS = ['chicken', 'burger', 'salad', 'wings', 'wrap', 'seafood', 'tacos', 'steak'];

function CalorieLabel({ cal }) {
  if (cal <= 500)  return <span className="text-emerald-600">Very Light</span>;
  if (cal <= 800)  return <span className="text-blue-600">Light</span>;
  if (cal <= 1200) return <span className="text-amber-600">Moderate</span>;
  if (cal <= 1800) return <span className="text-orange-600">Hearty</span>;
  return <span className="text-red-600">Very Hearty</span>;
}

export default function Home() {
  const [restaurant,   setRestaurant]   = useState('');
  const [mood,         setMood]         = useState('');
  const [calorieLimit, setCalorieLimit] = useState(800);
  const [goal,         setGoal]         = useState('');
  const [mealMode,     setMealMode]     = useState('entree'); // 'entree' | 'entree-side'
  const [budgetOn,     setBudgetOn]     = useState(false);
  const [budget,       setBudget]       = useState(20);

  const [results,   setResults]   = useState(null);
  const [sides,     setSides]     = useState([]);
  const [smartSwap, setSmartSwap] = useState(null);
  const [loading,   setLoading]   = useState(false);
  const [error,     setError]     = useState('');
  const [searched,  setSearched]  = useState(false);

  const handleSubmit = useCallback(async (e) => {
    e?.preventDefault();
    if (!restaurant) { setError('Please select a restaurant first.'); return; }
    setError('');
    setLoading(true);
    setSearched(true);

    try {
      const params = new URLSearchParams({
        restaurant,
        mood,
        calories: calorieLimit,
        goal,
        mode: mealMode,
        ...(budgetOn ? { budget } : {}),
      });
      const res  = await fetch(`/api/recommend?${params}`);
      const data = await res.json();
      setResults(data.results  ?? []);
      setSides(data.sides      ?? []);
      setSmartSwap(data.smartSwap ?? null);
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [restaurant, mood, calorieLimit, goal, mealMode, budgetOn, budget]);

  const selectedRestaurantName = RESTAURANTS.find(r => r.id === restaurant)?.name ?? '';
  const includesSide = mealMode === 'entree-side';

  return (
    <div className="min-h-screen bg-stone-50">

      {/* ── Header ── */}
      <header className="bg-white border-b border-stone-200 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-orange-500 rounded-xl flex items-center justify-center shrink-0">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-lg font-bold text-stone-900 leading-none">SmartOrder</h1>
              <p className="text-xs text-stone-400">Eat smarter, not less</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-7">

        {/* ── Hero ── */}
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 leading-snug">
            What&rsquo;s the best thing to order?
          </h2>
          <p className="text-stone-500 mt-1 text-[15px]">
            Set your calorie target, pick a restaurant, and see every option that fits.
          </p>
        </div>

        {/* ── Form card ── */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200 shadow-sm p-5 mb-6 space-y-5">

          {/* Restaurant */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">Restaurant</label>
            <select
              value={restaurant}
              onChange={e => setRestaurant(e.target.value)}
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-stone-800 bg-white focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
            >
              <option value="">— Choose a restaurant —</option>
              {RESTAURANTS.map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          {/* Meal mode toggle */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">Meal type</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { id: 'entree',       label: 'Entrée only',        sub: 'Just the main dish' },
                { id: 'entree-side',  label: 'Entrée + Side',      sub: 'Add a side to each option' },
              ].map(opt => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setMealMode(opt.id)}
                  className={`text-left py-2.5 px-3 rounded-xl border transition-colors ${
                    mealMode === opt.id
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-stone-50 text-stone-600 border-stone-200 hover:border-orange-300'
                  }`}
                >
                  <div className="text-sm font-semibold">{opt.label}</div>
                  <div className={`text-xs mt-0.5 ${mealMode === opt.id ? 'text-orange-100' : 'text-stone-400'}`}>
                    {opt.sub}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Mood */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
              What are you in the mood for?
              <span className="font-normal text-stone-400 ml-1">(optional)</span>
            </label>
            <input
              type="text"
              value={mood}
              onChange={e => setMood(e.target.value)}
              placeholder="e.g. chicken, burger, salad…"
              className="w-full border border-stone-200 rounded-xl px-3 py-2.5 text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {MOOD_SUGGESTIONS.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setMood(mood === s ? '' : s)}
                  className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                    mood === s
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-orange-300 hover:text-orange-600'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Calorie limit */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-stone-700">Calorie limit</label>
              <div className="flex items-center gap-2">
                <span className="text-xl font-bold text-orange-600">{calorieLimit.toLocaleString()}</span>
                <span className="text-sm text-stone-400">cal — <CalorieLabel cal={calorieLimit} /></span>
              </div>
            </div>

            {/* Quick presets */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              {CALORIE_PRESETS.map(cal => (
                <button
                  key={cal}
                  type="button"
                  onClick={() => setCalorieLimit(cal)}
                  className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                    calorieLimit === cal
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-orange-300 hover:text-orange-600'
                  }`}
                >
                  {cal.toLocaleString()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCalorieLimit(3000)}
                className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                  calorieLimit === 3000
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-orange-300 hover:text-orange-600'
                }`}
              >
                All items
              </button>
            </div>

            {/* Slider */}
            <input
              type="range"
              min={200}
              max={3000}
              step={50}
              value={calorieLimit}
              onChange={e => setCalorieLimit(Number(e.target.value))}
              className="w-full accent-orange-500"
            />
            <div className="flex justify-between text-xs text-stone-400 mt-0.5">
              <span>200</span>
              <span>1,500</span>
              <span>3,000</span>
            </div>
          </div>

          {/* Budget */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-semibold text-stone-700">Budget</label>
              <button
                type="button"
                onClick={() => setBudgetOn(v => !v)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${budgetOn ? 'bg-orange-500' : 'bg-stone-200'}`}
              >
                <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${budgetOn ? 'translate-x-4' : 'translate-x-0.5'}`} />
              </button>
            </div>

            {budgetOn && (
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-orange-600">${budget}</span>
                  <span className="text-sm text-stone-400">max spend</span>
                </div>

                {/* Quick presets */}
                <div className="flex flex-wrap gap-1.5">
                  {BUDGET_PRESETS.map(b => (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBudget(b)}
                      className={`text-xs px-2.5 py-1 rounded-full border font-medium transition-colors ${
                        budget === b
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-orange-300 hover:text-orange-600'
                      }`}
                    >
                      ${b}
                    </button>
                  ))}
                </div>

                {/* Slider */}
                <input
                  type="range"
                  min={3}
                  max={50}
                  step={1}
                  value={budget}
                  onChange={e => setBudget(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
                <div className="flex justify-between text-xs text-stone-400">
                  <span>$3</span>
                  <span>$25</span>
                  <span>$50</span>
                </div>
              </div>
            )}
          </div>

          {/* Goal */}
          <div>
            <label className="block text-sm font-semibold text-stone-700 mb-1.5">
              Goal
              <span className="font-normal text-stone-400 ml-1">(optional)</span>
            </label>
            <div className="grid grid-cols-2 gap-2">
              {GOALS.map(g => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className={`text-sm py-2 px-3 rounded-xl border text-left transition-colors ${
                    goal === g.id
                      ? 'bg-orange-500 text-white border-orange-500'
                      : 'bg-stone-50 text-stone-500 border-stone-200 hover:border-orange-300 hover:text-orange-600'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-semibold rounded-xl py-3 text-base transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Finding options…' : 'Show me what to order'}
          </button>
        </form>

        {/* ── Results ── */}
        {searched && !loading && results !== null && (
          <section>
            {/* Results header */}
            <div className="flex items-baseline justify-between mb-1">
              <h2 className="text-lg font-bold text-stone-900">
                {results.length > 0 ? 'Options within your limit' : 'No matches found'}
              </h2>
              {results.length > 0 && (
                <span className="text-sm text-stone-400">{results.length} options</span>
              )}
            </div>
            <p className="text-sm text-stone-400 mb-4">
              {selectedRestaurantName && `${selectedRestaurantName} · `}
              Under {calorieLimit.toLocaleString()} cal
              {budgetOn ? ` · Under $${budget}` : ''}
              {mealMode === 'entree-side' ? ' (entrée only — add a side below)' : ''}
              {mood ? ` · "${mood}"` : ''}
            </p>

            {/* Empty state */}
            {results.length === 0 ? (
              <div className="bg-white rounded-2xl border border-stone-200 p-8 text-center">
                <p className="text-stone-500 mb-2">
                  No items fit under {calorieLimit.toLocaleString()} cal
                  {mood ? ` matching "${mood}"` : ''}.
                </p>
                <p className="text-sm text-stone-400">Try raising the calorie limit or clearing the mood filter.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {results.map((result, i) => (
                  <ResultCard
                    key={`${result.item}-${result.variationType}-${i}`}
                    result={result}
                    rank={i}
                    sides={sides}
                    includesSide={includesSide}
                  />
                ))}
              </div>
            )}

            {/* Smart swap */}
            {smartSwap && <SmartSwap swap={smartSwap} />}

            {/* Note */}
            {results.length > 0 && (
              <p className="text-xs text-stone-400 mt-6 text-center leading-relaxed">
                Nutrition data is approximate and sourced from publicly available restaurant guides.
                Sauce / dressing calories are added on top of base item calories.
                Actual values may vary.
              </p>
            )}
          </section>
        )}

      </main>
    </div>
  );
}
