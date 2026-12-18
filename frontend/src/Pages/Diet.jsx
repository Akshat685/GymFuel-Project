import { LuUtensils } from 'react-icons/lu';
import { Notice } from '../components/ui';
import MealCard from '../components/workspace/MealCard';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import ResourcePage from '../components/workspace/ResourcePage';
import { fetchDiets, createDiet, updateDiet, deleteDiet } from '../features/customers/dietSlice';
import { fetchDietCategories } from '../features/customers/dietCategorySlice';
import { validMeal } from '../lib/planning';
const select = (state) => state.diets.diets;
export default function Diet() {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.dietCategories.categories);
  const meals = useSelector(select);
  const ready = useSelector((state) => state.diets.status === 'succeeded');
  const counts = useMemo(() => {
    const totals = new Map();
    for (const { category } of meals) totals.set(category, (totals.get(category) || 0) + 1);
    return totals;
  }, [meals]);
  const categoryNames = new Map(categories.map(({ _id, name }) => [_id, name]));
  const [params, setParams] = useSearchParams();
  const active = params.get('category') || '';
  const [categoryError, setCategoryError] = useState('');
  const [categoryLoading, setCategoryLoading] = useState(true);
  const loadCategories = useCallback(async () => {
    setCategoryError('');
    setCategoryLoading(true);
    try {
      await dispatch(fetchDietCategories()).unwrap();
    } catch {
      setCategoryError('Categories could not be loaded.');
    } finally {
      setCategoryLoading(false);
    }
  }, [dispatch]);
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);
  const config = {
    kind: 'meals',
    icon: LuUtensils,
    eyebrow: 'Meal library',
    placeholder: 'Search meals, types or notes',
    facet: { key: 'mealType', label: 'meal types', values: ['Breakfast', 'Lunch', 'Snack', 'Dinner'] },
    title: 'Meal plans',
    singular: 'Meal',
    description: 'Open a photo to read the notes and compare serving sizes.',
    emptyText: 'Add meals to your categories, then explore suggestions from the overview.',
    select,
    fetch: fetchDiets,
    create: createDiet,
    update: updateDiet,
    remove: deleteDiet,
    name: (record) => record.foodItem,
    search: (record) => `${record.foodItem} ${record.mealType} ${record.notes || ''}`,
    disabled: !categories.length || categoryLoading || Boolean(categoryError),
    empty: {
      mealType: '',
      foodItem: '',
      servingSize: '',
      calories: '',
      protein: '',
      carbs: '',
      fats: '',
      fiber: '',
      notes: '',
      category: categories.some((c) => c._id === active) ? active : '',
    },
    validate: (record) =>
      validMeal(record)
        ? null
        : 'Complete every required field. Nutrition values can be zero, but cannot be negative.',
    fields: [
      { key: 'foodItem', label: 'Food name', placeholder: 'e.g. Paneer tikka bowl' },
      { key: 'mealType', label: 'Meal type', options: ['Breakfast', 'Snack', 'Lunch', 'Dinner'] },
      {
        key: 'category',
        label: 'Diet category',
        placeholder: 'Choose category',
        options: categories.map((category) => [category._id, category.name]),
      },
      { key: 'servingSize', label: 'Serving size', placeholder: 'e.g. 1 bowl' },
      ...['calories', 'protein', 'carbs', 'fats', 'fiber'].map((key) => ({
        key,
        label: `${key[0].toUpperCase() + key.slice(1)} (${key === 'calories' ? 'kcal' : 'g'})`,
        type: 'number',
        section: key === 'calories' ? 'Nutrition per serving' : undefined,
        span: key === 'calories' || key === 'protein' ? '' : 'third',
        placeholder: '0',
      })),
      { key: 'notes', label: 'Notes', type: 'textarea', optional: true, wide: true },
    ],
    renderCard: (record, actions) => (
      <MealCard
        meal={record}
        category={categoryNames.get(record.category) || (categoryLoading ? 'Loading…' : 'Uncategorized')}
        actions={actions}
      />
    ),
  };
  return (
    <ResourcePage
      filterKey={active}
      config={config}
      filter={active ? (record) => record.category === active : null}
      toolbar={
        <>
          {!categoryLoading && !categoryError && active && !categories.some((c) => c._id === active) && (
            <Notice kind="warn" action={<button onClick={() => setParams({})}>Show all meals</button>}>
              This category is no longer available.
            </Notice>
          )}
          {categoryError && (
            <Notice kind="bad" action={<button onClick={loadCategories}>Retry categories</button>}>
              {categoryError}
            </Notice>
          )}
          {!categoryLoading && !categoryError && !categories.length && (
            <p className="save-notice">
              <Link to="/dietcategory">Create a category</Link> before adding your first meal.
            </p>
          )}
          <div className="filter-tabs" role="group" aria-label="Filter by diet category">
            <button className="quiet-button" aria-pressed={!active} onClick={() => setParams({})}>
              All meals {ready && <span aria-hidden>{meals.length}</span>}
            </button>
            {categories.map((category) => (
              <button
                className="quiet-button"
                key={category._id}
                aria-pressed={active === category._id}
                onClick={() => setParams({ category: category._id })}
              >
                {category.name}
                {ready && <span aria-hidden>{counts.get(category._id) || 0}</span>}
              </button>
            ))}
          </div>
        </>
      }
    />
  );
}
