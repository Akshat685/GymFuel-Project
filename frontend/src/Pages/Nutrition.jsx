import { LuApple } from 'react-icons/lu';
import Macros from '../components/workspace/Macros';
import React from 'react';
import ResourcePage from '../components/workspace/ResourcePage';
import {
  fetchNutrition,
  createNutrition,
  updateNutrition,
  deleteNutrition,
} from '../features/customers/nutritionSlice';
const numeric = (key, label, optional = false) => ({
  key,
  label,
  type: 'number',
  optional,
  span: 'quarter',
  placeholder: optional ? 'Optional' : '0',
  section: key === 'calories' ? 'Nutrition per serving' : undefined,
});
const config = {
  kind: 'foods',
  icon: LuApple,
  eyebrow: 'Food reference',
  placeholder: 'Search food, category or type',
  facet: { key: 'foodType', label: 'food types', values: ['Veg', 'Non-Veg'] },
  title: 'Nutrition library',
  singular: 'Nutrition item',
  description: 'Explore foods by serving size, nutrients and dietary preferences.',
  emptyText: 'Add a food with its serving size and nutritional values.',
  select: (state) => state.nutrition.items,
  fetch: fetchNutrition,
  create: createNutrition,
  update: (data) => updateNutrition({ id: data._id, data }),
  remove: deleteNutrition,
  name: (record) => record.foodItem,
  search: (record) => `${record.foodItem} ${record.category} ${record.foodType}`,
  badge: (record) => (
    <>
      {record.category}
      <span className={'diet-tag ' + (record.foodType === 'Veg' ? 'veg' : 'nonveg')}>
        {record.foodType}
      </span>
    </>
  ),
  empty: {
    foodItem: '',
    protein: '',
    carbs: '',
    fats: '',
    calories: '',
    servingSize: '',
    category: '',
    dietaryRestrictions: [],
    micronutrients: { calcium: '', iron: '' },
    fiber: '',
    sugar: '',
    foodType: '',
  },
  fields: [
    { key: 'foodItem', label: 'Food name', placeholder: 'e.g. Rolled oats' },
    { key: 'servingSize', label: 'Serving size', placeholder: 'e.g. 50 g dry' },
    {
      key: 'category',
      label: 'Food category',
      placeholder: 'Choose category',
      options: ['Vegetable', 'Fruit', 'Meat', 'Dairy', 'Grains', 'Nuts', 'Other'],
    },
    {
      key: 'foodType',
      label: 'Food type',
      options: [
        ['Veg', 'Vegetarian'],
        ['Non-Veg', 'Non-vegetarian'],
      ],
    },
    numeric('calories', 'Calories (kcal)'),
    numeric('protein', 'Protein (g)'),
    numeric('carbs', 'Carbohydrates (g)'),
    numeric('fats', 'Fat (g)'),
    numeric('fiber', 'Fiber (g)', true),
    numeric('sugar', 'Sugar (g)', true),
    numeric('micronutrients.calcium', 'Calcium (mg)', true),
    numeric('micronutrients.iron', 'Iron (mg)', true),
    {
      key: 'dietaryRestrictions',
      label: 'Dietary restrictions',
      type: 'checkboxes',
      optional: true,
      choices: ['Vegan', 'Vegetarian', 'Gluten-Free', 'Dairy-Free', 'Nut-Free', 'None'],
    },
  ],
  render: (record) => (
    <>
      <Macros record={record} />
      <details className="food-facts">
        <summary>More nutrition details</summary>
        <div className="detail-list">
          Fiber {record.fiber ?? '—'} g · Sugar {record.sugar ?? '—'} g<br />
          Calcium {record.micronutrients?.calcium ?? '—'} mg · Iron {record.micronutrients?.iron ?? '—'}{' '}
          mg
          <br />
          {record.dietaryRestrictions?.join(', ') || 'No restrictions recorded'}
        </div>
      </details>
    </>
  ),
};
export default function Nutrition() {
  return <ResourcePage config={config} />;
}
