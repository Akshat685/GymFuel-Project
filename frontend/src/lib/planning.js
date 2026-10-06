// Bounded selection: each food can be used once, even when the target cannot be met.
export function selectMeals(meals, target) {
  if (!(Number(target) > 0)) return [];
  const queue = meals.filter(meal => Number(meal.protein) > 0);
  const selected = [];
  const used = new Set();
  let total = 0;
  const order = ['breakfast', 'snack', 'lunch', 'snack', 'dinner'];
  while (queue.length && total < Number(target)) {
    let added = false;
    for (const type of order) {
      const index = queue.findIndex(meal => meal.mealType?.toLowerCase() === type && !used.has(meal.foodItem?.trim().toLowerCase()));
      if (index < 0) continue;
      const [meal] = queue.splice(index, 1);
      selected.push(meal); used.add(meal.foodItem?.trim().toLowerCase()); total += Number(meal.protein); added = true;
      if (total >= Number(target)) break;
    }
    if (!added) break;
  }
  return selected;
}
export function adultBmi(customer) {
  if (!customer || ![customer.age, customer.weight, customer.height].every(value => Number.isFinite(Number(value))) || Number(customer.age) < 20 || !(Number(customer.weight) > 0) || !(Number(customer.height) > 0)) return null;
  const value = Number(customer.weight) / (Number(customer.height) / 100) ** 2;
  // CDC adult categories: https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
  return { value: value.toFixed(1), category: value < 18.5 ? 'Underweight' : value < 25 ? 'Healthy weight' : value < 30 ? 'Overweight' : 'Obesity' };
}
export function validMeal(meal) {
  return ['mealType', 'foodItem', 'servingSize', 'category'].every(key => String(meal[key] ?? '').trim()) &&
    ['calories', 'protein', 'carbs', 'fats', 'fiber'].every(key => meal[key] !== '' && meal[key] != null && Number.isFinite(Number(meal[key])) && Number(meal[key]) >= 0);
}
