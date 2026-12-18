import { LuLayers, LuArrowUpRight } from 'react-icons/lu';
import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDiets } from '../features/customers/dietSlice';
import { Link } from 'react-router-dom';
import ResourcePage from '../components/workspace/ResourcePage';
import {
  fetchDietCategories,
  addCategory,
  updateCategory,
  deleteCategory,
} from '../features/customers/dietCategorySlice';
const config = {
  kind: 'collections',
  icon: LuLayers,
  eyebrow: 'Meal organization',
  placeholder: 'Search names or descriptions',
  title: 'Diet categories',
  singular: 'Category',
  description: 'Compare meals by goal. The planner uses Maintenance, Weight Gain and Weight Loss.',
  emptyText: 'Create categories such as Maintenance, Weight Gain, or Weight Loss.',
  select: (state) => state.dietCategories.categories,
  fetch: fetchDietCategories,
  create: addCategory,
  update: (record) =>
    updateCategory({
      id: record._id,
      updatedCategory: { name: record.name, description: record.description },
    }),
  remove: deleteCategory,
  name: (record) => record.name,
  search: (record) => `${record.name} ${record.description}`,
  empty: { name: '', description: '' },
  fields: [
    { key: 'name', label: 'Category name', wide: true },
    { key: 'description', label: 'Description', type: 'textarea', wide: true },
  ],
};

function CategoryDetails({ record, stats }) {
  return (
    <>
      <p>{record.description}</p>
      {stats && (
        <dl className="collection-stats">
          <div>
            <dt>Meals</dt>
            <dd>{stats.count}</dd>
          </div>
          <div>
            <dt>Avg. calories</dt>
            <dd>
              {stats.count ? (
                <>
                  {Math.round(stats.calories / stats.count)} <small>kcal</small>
                </>
              ) : (
                '—'
              )}
            </dd>
          </div>
          <div>
            <dt>Avg. protein</dt>
            <dd>
              {stats.count ? (
                <>
                  {+(stats.protein / stats.count).toFixed(1)} <small>g</small>
                </>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>
      )}
      <Link className="category-link" to={'/diet?category=' + encodeURIComponent(record._id)}>
        Explore meals <LuArrowUpRight aria-hidden size={18} />
      </Link>
    </>
  );
}

export default function DietCategory() {
  const dispatch = useDispatch();
  const diets = useSelector((s) => s.diets.diets);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let current = true;
    dispatch(fetchDiets()).then((action) => {
      if (current) setReady(fetchDiets.fulfilled.match(action));
    });
    return () => {
      current = false;
    };
  }, [dispatch]);
  const totals = useMemo(() => {
    const map = new Map();
    for (const meal of diets) {
      const summary = map.get(meal.category) || { count: 0, calories: 0, protein: 0 };
      summary.count++;
      summary.calories += Number(meal.calories);
      summary.protein += Number(meal.protein);
      map.set(meal.category, summary);
    }
    return map;
  }, [diets]);
  return (
    <ResourcePage
      config={{
        ...config,
        render: (record) => (
          <CategoryDetails
            record={record}
            stats={ready ? totals.get(record._id) || { count: 0 } : null}
          />
        ),
      }}
    />
  );
}
