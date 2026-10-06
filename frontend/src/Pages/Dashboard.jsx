import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchNutrition } from '../features/customers/nutritionSlice';
import { fetchDietCategories } from '../features/customers/dietCategorySlice';
import { fetchDiets } from '../features/customers/dietSlice';
import { fetchCustomers } from '../features/customers/customerSlice';
import { PageHeading } from '../components/workspace/ResourcePage';
import { adultBmi, selectMeals } from '../lib/planning';
function MealTable({ meals, emptyText }) {
  return <div className="table-scroll" tabIndex={0} aria-label="Suggested meals"><table><thead><tr><th scope="col">Meal</th><th scope="col">Food</th><th scope="col">Protein</th></tr></thead><tbody>{meals.length ? meals.map(meal => <tr key={meal._id}><td>{meal.mealType}</td><td>{meal.foodItem}</td><td>{meal.protein} g</td></tr>) : <tr><td colSpan={3}>{emptyText}</td></tr>}</tbody></table></div>;
}
export default function Dashboard() {
  const dispatch = useDispatch();
  const customers = useSelector(state => state.customers.customers);
  const nutrition = useSelector(state => state.nutrition.items);
  const categories = useSelector(state => state.dietCategories.categories);
  const diets = useSelector(state => state.diets.diets);
  const username = useSelector(state => state.auth.username) || 'Coach';
  const [customerId,setCustomerId] = useState('');
  const [weightGoal,setWeightGoal] = useState('');
  const [goalType,setGoalType] = useState('');
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState('');
  const load = useCallback(async () => {
    setLoading(true);setError('');
    const results = await Promise.allSettled([fetchCustomers,fetchNutrition,fetchDietCategories,fetchDiets].map(fetch => dispatch(fetch()).unwrap()));
    if (results.some(result => result.status === 'rejected')) setError('Some workspace data could not be loaded. Counts and suggestions may be incomplete.');
    setLoading(false);
  },[dispatch]);
  useEffect(() => { load(); },[load]);
  const customer = customers.find(record => record._id === customerId);
  const bmi = adultBmi(customer);
  const protein = Number(customer?.weight) > 0 ? +(Number(customer.weight)*1.6).toFixed(1) : 0;
  const goalProtein = customer && goalType ? +(Number(customer.weight)*(goalType === 'Weight Gain' ? 2.1 : 1.5)).toFixed(1) : 0;
  const mealsFor = useCallback((name,target) => {
    const category = categories.find(record => record.name.toLowerCase() === name.toLowerCase());
    return category ? selectMeals(diets.filter(meal => meal.category === category._id),target) : [];
  },[categories,diets]);
  const maintenance = useMemo(() => mealsFor('Maintenance',protein),[mealsFor,protein]);
  const goalMeals = useMemo(() => weightGoal ? mealsFor(goalType,goalProtein) : [],[mealsFor,goalType,goalProtein,weightGoal]);
  const cards = [['Customers',customers.length,'People you coach','/customers'],['Nutrition library',nutrition.length,'Foods at your fingertips','/nutrition'],['Diet categories',categories.length,'Collections for every goal','/dietcategory'],['Meal plans',diets.length,'Meals ready to build on','/diet']];
  return <section><PageHeading eyebrow="LET’S MAKE TODAY COUNT" title={`Welcome back, ${username.split(' ')[0]}.`} description="A little clarity for your day. A little momentum for your customers."><Link className="primary-button" to="/customers">Manage customers ↗</Link></PageHeading>
    {error && <p role="alert" className="workspace-error">{error}<button className="quiet-button" onClick={load}>Retry</button></p>}
    <div className="stat-grid">{cards.map(([title,count,detail,path]) => <Link className="stat-card" to={path} key={path}><span>{title}<span aria-hidden="true">↗</span></span><strong>{loading ? '—' : count}</strong><small>{detail}</small></Link>)}</div>
    <div className="planning-grid"><section className="panel"><p className="eyebrow">01 / THE STARTING POINT</p><h2>Customer snapshot</h2><p>Choose a customer to explore their current measurements and meals.</p><label htmlFor="dashboard-customer">Customer</label><select id="dashboard-customer" value={customerId} onChange={event => setCustomerId(event.target.value)}><option value="">Select a customer</option>{customers.map(record => <option value={record._id} key={record._id}>{record.name}</option>)}</select>{!loading && !customers.length && <p><Link to="/customers">Add your first customer →</Link></p>}
    {customer && <div className="bmi-readout"><p>Body mass index</p><strong>{bmi?.value || '—'}</strong><span>{bmi?.category || 'Adult BMI is available for ages 20+ with valid measurements.'}</span></div>}
    <label htmlFor="dashboard-weight">Weight goal</label><select id="dashboard-weight" value={weightGoal} onChange={event => setWeightGoal(event.target.value)}><option value="">Choose a change</option>{[1,2,3,4,5].map(value => <option key={value} value={value}>{value} kg</option>)}</select><label htmlFor="dashboard-goal">Goal direction</label><select id="dashboard-goal" value={goalType} onChange={event => setGoalType(event.target.value)}><option value="">Choose a direction</option><option>Weight Gain</option><option>Weight Loss</option></select>
    <p className="planning-note">BMI is a screening measure for adults, not a diagnosis. Review goals and nutritional needs with an appropriately qualified professional.</p></section>
    <div className="planning-results"><section className="panel"><p className="eyebrow">02 / THE DAILY FOUNDATION</p><h2>Maintenance suggestions</h2><p>Meals from your Maintenance category, ordered through the day.</p>{protein > 0 && <span className="estimate">Planning estimate · {protein} g protein</span>}<MealTable meals={maintenance} emptyText={customer ? 'No matching meals yet. Add meals to the Maintenance category.' : 'Select a customer to explore your meal library.'} /></section>
    <section className="panel"><p className="eyebrow">03 / THE NEXT STEP</p><h2>Meals for their goal</h2><p>{weightGoal && goalType ? `${weightGoal} kg · ${goalType}. Review the target with your customer.` : 'Choose a weight goal and direction to explore a matching category.'}</p>{goalProtein > 0 && weightGoal && <span className="estimate">Planning estimate · {goalProtein} g protein</span>}<MealTable meals={goalMeals} emptyText={customer && weightGoal && goalType ? `No matching meals yet. Add meals to the ${goalType} category.` : 'Select a customer, weight goal, and direction.'} /></section>
    <p className="planning-note">Suggestions use the existing GymFuel planning factors: 1.6 g/kg for maintenance, 2.1 g/kg for gain, and 1.5 g/kg for loss. These are planning assumptions, not individualized dietary advice. A limited library may not meet the estimate; each food appears at most once.</p></div></div>
  </section>;
}
