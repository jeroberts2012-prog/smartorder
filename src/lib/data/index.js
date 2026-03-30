import chickFilA from './chick-fil-a.js';
import chipotle from './chipotle.js';
import mcdonalds from './mcdonalds.js';
import wendys from './wendys.js';
import burgerKing from './burger-king.js';
import buffaloWildWings from './buffalo-wild-wings.js';
import applebees from './applebees.js';
import cheesecakeFactory from './cheesecake-factory.js';
import gloryDays from './glory-days.js';

export const RESTAURANTS = [
  { id: 'chick-fil-a',         name: "Chick-fil-A",           data: chickFilA },
  { id: 'chipotle',            name: 'Chipotle',               data: chipotle },
  { id: 'mcdonalds',           name: "McDonald's",             data: mcdonalds },
  { id: 'wendys',              name: "Wendy's",                data: wendys },
  { id: 'burger-king',         name: 'Burger King',            data: burgerKing },
  { id: 'buffalo-wild-wings',  name: 'Buffalo Wild Wings',     data: buffaloWildWings },
  { id: 'applebees',           name: "Applebee's",             data: applebees },
  { id: 'cheesecake-factory',  name: 'The Cheesecake Factory', data: cheesecakeFactory },
  { id: 'glory-days',          name: 'Glory Days Grill',       data: gloryDays },
];

export function getRestaurantData(restaurantId) {
  const restaurant = RESTAURANTS.find(r => r.id === restaurantId);
  return restaurant ? restaurant.data : [];
}

export function getRestaurantNames() {
  return RESTAURANTS.map(r => ({ id: r.id, name: r.name }));
}
