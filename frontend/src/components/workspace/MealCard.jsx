import React, { useState } from 'react';
import { Dialog, useMediaQuery } from '@mui/material';
import { LuSunrise, LuSun, LuMoon, LuApple, LuUtensils, LuMaximize2, LuX } from 'react-icons/lu';
import Macros from './Macros';
import { GoalTag } from './RecordArt';
import { useFoodPhoto } from './useFoodPhoto';
import '../../styles/meals.css';

// Vite resolves local URLs at build time. Only images in the visible results need to load.
const photos = import.meta.glob('../../images/meals/*.webp', { eager: true, import: 'default' });
const prepBoard = photos['../../images/meals/prep-board.webp'];
const icons = new Map([
  ['Breakfast', LuSunrise],
  ['Lunch', LuSun],
  ['Snack', LuApple],
  ['Dinner', LuMoon],
]);

function mealPhoto(name) {
  const slug = String(name ?? '')
    .trim()
    .toLowerCase()
    .replaceAll('&', ' and ')
    .replace(/[\s-]+/g, '-');
  return photos['../../images/meals/' + slug + '.webp'] || prepBoard;
}

function MealTime({ type }) {
  const Icon = icons.get(type) || LuUtensils;
  return (
    <span className="meal-time">
      <Icon aria-hidden size={16} />
      {type}
    </span>
  );
}

function MealPreview({ meal, photo, category, onClose }) {
  const [portion, setPortion] = useState(1);
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const totals = {
    servingSize:
      portion === 0.5 ? 'Half a serving' : portion === 1 ? '1 serving' : portion + ' servings',
  };
  for (const key of ['calories', 'protein', 'carbs', 'fats', 'fiber']) {
    const value = meal[key];
    totals[key] = value == null || value === '' ? '—' : Number((value * portion).toFixed(2));
  }
  return (
    <Dialog
      open
      onClose={onClose}
      aria-labelledby="meal-title"
      maxWidth={false}
      transitionDuration={reduce ? 0 : 200}
      PaperProps={{ className: 'meal-preview' }}
    >
      <button className="preview-close" aria-label="Close meal preview" onClick={onClose}>
        <LuX size={21} aria-hidden />
      </button>
      <img className="preview-photo" src={photo} alt="" width="600" height="400" />
      <div className="preview-scroll">
        <div className="preview-copy">
          <div className="meal-labels">
            <MealTime type={meal.mealType} />
            <GoalTag name={category} />
          </div>
          <h2 id="meal-title">{meal.foodItem}</h2>
          <p className="meal-serving">One serving · {meal.servingSize}</p>
          {meal.notes && <p className="meal-notes">{meal.notes}</p>}
          <div className="portion-controls">
            <h3 id="portion-label">Servings</h3>
            <div role="group" aria-labelledby="portion-label">
              {[0.5, 1, 1.5, 2].map((n) => (
                <button key={n} aria-pressed={n === portion} onClick={() => setPortion(n)}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="meal-facts" aria-live="polite" aria-atomic="true">
            <Macros record={totals} withFiber />
          </div>
        </div>
      </div>
    </Dialog>
  );
}

export default function MealCard({ meal, category, actions }) {
  const [open, setOpen] = useState(false);
  const uploaded = useFoodPhoto('meals', meal);
  const photo = uploaded.src || mealPhoto(meal.foodItem);
  return (
    <>
      <button
        type="button"
        className="meal-cover"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-label={'View ' + meal.foodItem + ' · ' + meal.mealType}
      >
        <img src={photo} alt="" width="600" height="400" loading="lazy" decoding="async" />
        <MealTime type={meal.mealType} />
        <span className="meal-expand">
          <LuMaximize2 size={16} aria-hidden />
        </span>
      </button>
      <div className="meal-content">
        <h2>{meal.foodItem}</h2>
        <div className="meal-facts">
          <Macros record={meal} withFiber />
        </div>
        {meal.notes && <p className="meal-notes">{meal.notes}</p>}
        <footer>
          <GoalTag name={category} />
          {actions}
        </footer>
      </div>
      {open && (
        <MealPreview meal={meal} photo={photo} category={category} onClose={() => setOpen(false)} />
      )}
    </>
  );
}
