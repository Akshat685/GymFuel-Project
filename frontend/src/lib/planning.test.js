import { adultBmi, selectMeals, validMeal } from './planning';

test('selection terminates when available meals cannot meet the target', () => {
  const meals = [{ foodItem: 'Oats', mealType: 'Breakfast', protein: 5 }, { foodItem: 'Oats', mealType: 'Snack', protein: 5 }, { foodItem: 'Rice', mealType: 'Lunch', protein: 0 }];
  expect(selectMeals(meals, 150)).toEqual([meals[0]]);
  expect(selectMeals([], 150)).toEqual([]);
  expect(selectMeals([{ foodItem: 'Soup', mealType: 'Other', protein: 8 }], 150)).toEqual([]);
});
test('selection preserves meal ordering and stops after reaching the target', () => {
  const breakfast = { foodItem: 'Oats', mealType: 'Breakfast', protein: 20 };
  const lunch = { foodItem: 'Tofu', mealType: 'Lunch', protein: 25 };
  const dinner = { foodItem: 'Beans', mealType: 'Dinner', protein: 18 };
  expect(selectMeals([dinner, lunch, breakfast], 40)).toEqual([breakfast, lunch]);
});
test('adult BMI boundaries are exact and invalid values are excluded', () => {
  expect(adultBmi({ age: 30, height: 200, weight: 100 }).category).toBe('Overweight');
  expect(adultBmi({ age: 30, height: 200, weight: 120 }).category).toBe('Obesity');
  expect(adultBmi({ age: 16, height: 170, weight: 60 })).toBeNull();
  expect(adultBmi({ age: 30, height: 0, weight: 60 })).toBeNull();
});
test('meal validation accepts zero nutrients but rejects negative or missing values', () => {
  const meal = { mealType: 'Lunch', foodItem: 'Rice', servingSize: '100g', category: 'cat1', calories: 100, protein: 0, carbs: 25, fats: 0, fiber: 0 };
  expect(validMeal(meal)).toBe(true);
  expect(validMeal({ ...meal, protein: '' })).toBe(false);
  expect(validMeal({ ...meal, fats: -1 })).toBe(false);
});
