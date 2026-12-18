import React from 'react';
import { useFoodPhoto } from './useFoodPhoto';
import {
  LuApple,
  LuCarrot,
  LuMilk,
  LuWheat,
  LuNut,
  LuBeef,
  LuLeaf,
  LuLayers,
  LuTrendingUp,
  LuTrendingDown,
  LuMinus,
} from 'react-icons/lu';

// Image coordinates in the four-column ingredient sheet. User-created foods
// without an exact match use a category symbol rather than a misleading photo.
const ingredients = [
  'rolled oats',
  'brown rice',
  'whole wheat roti',
  'poha',
  'moong dal',
  'chickpeas',
  'rajma',
  'firm tofu',
  'paneer',
  'greek yogurt',
  'toned milk',
  'banana',
  'apple',
  'almonds',
  'spinach',
  'sweet potato',
  'boiled eggs',
  'grilled chicken breast',
  'carrots',
  'broccoli',
];
const foodIcons = new Map(
  Object.entries({
    Vegetable: LuCarrot,
    Meat: LuBeef,
    Dairy: LuMilk,
    Grains: LuWheat,
    Nuts: LuNut,
    Fruit: LuApple,
  }),
);
const goals = ['Maintenance', 'Weight Gain', 'Weight Loss'];
export function goalIndex(name) {
  return goals.findIndex((g) => g.toLowerCase() === name?.trim().toLowerCase());
}

export function Ingredient({ food }) {
  const uploaded = useFoodPhoto('foods', food);
  if (uploaded.src) return <img className="ingredient-art uploaded" src={uploaded.src} alt="" />;
  const i = ingredients.indexOf(food.foodItem?.toLowerCase().trim());
  const Icon = foodIcons.get(food.category) || LuLeaf;
  if (i < 0)
    return (
      <span className="ingredient-art no-photo" aria-hidden>
        <Icon size={28} />
      </span>
    );
  return (
    <span
      aria-hidden
      className="ingredient-art"
      style={{ backgroundPosition: ((i % 4) * 100) / 3 + '% ' + Math.floor(i / 4) * 25 + '%' }}
    />
  );
}

export function CategoryCover({ name }) {
  const i = goalIndex(name);
  return (
    <div className={'category-art' + (i < 0 ? ' custom-cover' : '')} aria-hidden>
      {i < 0 ? <LuLayers size={60} /> : <div style={{ backgroundPosition: i * 50 + '% center' }} />}
    </div>
  );
}
export function GoalTag({ name }) {
  const i = goalIndex(name);
  const Icon = [LuMinus, LuTrendingUp, LuTrendingDown][i] || LuLayers;
  return (
    <span className={'goal-tag tone-' + i}>
      <Icon aria-hidden />
      {name}
    </span>
  );
}
