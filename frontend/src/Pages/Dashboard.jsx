import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNutrition } from '../features/customers/nutritionSlice';
import { fetchDietCategories } from '../features/customers/dietCategorySlice';
import { fetchDiets } from '../features/customers/dietSlice';
import { fetchCustomers } from '../features/customers/customerSlice';
import VisionOverview from '../components/workspace/VisionOverview';
import SessionPlanner from '../components/workspace/SessionPlanner';
import { Notice } from '../components/ui';
import '../styles/Dashboard.css';

export default function Dashboard() {
  const dispatch = useDispatch();
  const customers = useSelector((state) => state.customers.customers);
  const nutrition = useSelector((state) => state.nutrition.items);
  const categories = useSelector((state) => state.dietCategories.categories);
  const diets = useSelector((state) => state.diets.diets);
  const username = useSelector((state) => state.auth.username) || 'Coach';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const results = await Promise.allSettled(
      [fetchCustomers, fetchNutrition, fetchDietCategories, fetchDiets].map((fetch) =>
        dispatch(fetch()).unwrap(),
      ),
    );
    if (results.some((result) => result.status === 'rejected'))
      setError('Some workspace data could not be loaded. Retry to see counts and suggestions.');
    setLoading(false);
  }, [dispatch]);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="overview">
      {error && (
        <Notice kind="bad" action={<button onClick={load}>Retry</button>}>
          {error}
        </Notice>
      )}
      <VisionOverview {...{ username, customers, nutrition, categories, diets, loading, error }} />
      <SessionPlanner {...{ customers, categories, diets, loading, error }} />
    </div>
  );
}
