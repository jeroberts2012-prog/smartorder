import { NextResponse } from 'next/server';
import { getRecommendations } from '@/lib/engine';

export async function GET(request) {
  const { searchParams } = new URL(request.url);

  const restaurant   = searchParams.get('restaurant');
  const mood         = searchParams.get('mood')      || '';
  const calorieLimit = parseInt(searchParams.get('calories') || '800', 10);
  const goal         = searchParams.get('goal')      || '';
  const includesSide = searchParams.get('mode')      === 'entree-side';
  const budgetRaw    = searchParams.get('budget');
  const budget       = budgetRaw ? parseFloat(budgetRaw) : null;

  if (!restaurant) {
    return NextResponse.json({ error: 'restaurant is required' }, { status: 400 });
  }

  const { results, sides, smartSwap } = getRecommendations({
    restaurant,
    mood,
    calorieLimit,
    budget,
    goal,
    includesSide,
  });

  return NextResponse.json({ results, sides, smartSwap });
}
