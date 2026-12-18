import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Choice from './Choice';
import {
  LuArrowRight,
  LuClipboardList,
  LuInfo,
  LuUser,
  LuTarget,
  LuScale,
  LuX,
  LuChevronDown,
  LuUtensils,
} from 'react-icons/lu';
import { adultBmi, selectMeals } from '../../lib/planning';

function Suggestions({ title, target, meals, empty }) {
  const total = meals.reduce((sum, meal) => sum + Number(meal.protein), 0);
  const difference = +(total - target).toFixed(1);
  return (
    <section className="suggestions">
      <div className="suggestion-top">
        <h3>{title}</h3>
        {target > 0 && <span>{target} g protein target</span>}
      </div>
      {target > 0 && meals.length > 0 && (
        <div className="protein-meter" aria-hidden>
          <div style={{ width: Math.min(100, (100 * total) / target) + '%' }} />
        </div>
      )}
      {meals.length ? (
        <>
          <table>
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr>
                <th scope="col">Meal</th>
                <th scope="col">Food &amp; serving</th>
                <th scope="col">Protein</th>
              </tr>
            </thead>
            <tbody>
              {meals.map((m) => (
                <tr key={m._id}>
                  <td>{m.mealType}</td>
                  <td>
                    <strong>{m.foodItem}</strong>
                    <small>
                      {m.servingSize} · {m.calories} kcal
                    </small>
                  </td>
                  <td>{m.protein} g</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="subtotal">
            <b>{+total.toFixed(1)} g total</b>
            <span>
              {difference
                ? Math.abs(difference) + ' g ' + (difference > 0 ? 'above' : 'below') + ' estimate'
                : 'Meets estimate'}
            </span>
          </p>
        </>
      ) : (
        <div className="plan-empty">{empty}</div>
      )}
    </section>
  );
}

const directions = ['Weight Gain', 'Weight Loss'];

export default function SessionPlanner({ customers, categories, diets, loading, error }) {
  useEffect(() => {
    // On a direct visit the browser may look for the anchor before this lazy route mounts.
    if (window.location.hash === '#session-planner') {
      document.getElementById('session-planner')?.scrollIntoView();
    }
  }, []);
  const [id, setId] = useState('');
  const [change, setChange] = useState('');
  const [direction, setDirection] = useState('');
  const customer = customers.find((c) => c._id === id);
  const bmi = adultBmi(customer);
  const weight = Number(customer?.weight);
  const measured = Number.isFinite(weight) && weight > 0;
  const protein = measured ? +(weight * 1.6).toFixed(1) : 0;
  const goal =
    change && direction && measured
      ? +(weight * (direction === 'Weight Gain' ? 2.1 : 1.5)).toFixed(1)
      : 0;
  function mealsFor(name, target) {
    if (!target) return [];
    const category = categories.find((c) => c.name?.trim().toLowerCase() === name.toLowerCase());
    return category
      ? selectMeals(
          diets.filter((meal) => meal.category === category._id),
          target,
        )
      : [];
  }
  function pick(value) {
    const saved = customers.find((c) => c._id === value)?.goal;
    setId(value);
    setChange('');
    setDirection(directions.includes(saved) ? saved : '');
  }
  return (
    <section className="planner panel" id="session-planner" tabIndex={-1}>
      <header>
        <h2>
          <span className="planner-icon">
            <LuClipboardList size={22} aria-hidden />
          </span>
          Session planner
        </h2>
        <div className="planner-actions">
          {customer && (
            <button className="btn outline" type="button" onClick={() => pick('')}>
              <LuX size={16} aria-hidden />
              Reset
            </button>
          )}
          <Link to="/diet" className="btn outline">
            <LuUtensils aria-hidden /> Meal library <LuArrowRight className="arrow" aria-hidden />
          </Link>
        </div>
      </header>
      {loading || error ? (
        <p role="status">{loading ? 'Loading planner…' : 'Retry above to load your planner.'}</p>
      ) : !customers.length ? (
        <p>
          <Link className="text-link" to="/customers">
            Add your first customer <LuArrowRight />
          </Link>
        </p>
      ) : (
        <>
          <div className="session-fields">
            <label htmlFor="dashboard-customer">
              Customer
              <Choice
                icon={LuUser}
                id="dashboard-customer"
                value={id}
                onChange={(e) => pick(e.target.value)}
              >
                <option value="">Select a customer</option>
                {customers.map((c) => (
                  <option value={c._id} key={c._id}>
                    {c.name}
                  </option>
                ))}
              </Choice>
            </label>
            <label htmlFor="dashboard-weight">
              Weight change
              <Choice
                icon={LuScale}
                id="dashboard-weight"
                value={change}
                onChange={(e) => setChange(e.target.value)}
                disabled={!customer}
              >
                <option value="">Select amount</option>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>
                    {n} kg
                  </option>
                ))}
              </Choice>
            </label>
            <label htmlFor="dashboard-goal">
              Goal
              <Choice
                icon={LuTarget}
                id="dashboard-goal"
                disabled={!customer}
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
              >
                <option value="">Select goal</option>
                {directions.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </Choice>
            </label>
          </div>
          <div className={'snapshot' + (customer ? ' chosen' : '')} role="status">
            {customer ? (
              <>
                <span>
                  <b>BMI</b> {bmi ? bmi.value + ' · ' + bmi.category : 'Adult measurements required'}
                </span>
                <span>{measured ? weight + ' kg' : 'Update weight to plan meals'}</span>
                <span>{customer.dietPreference}</span>
                {goal > 0 && (
                  <span>
                    {change} kg · {direction}
                  </span>
                )}
              </>
            ) : (
              <>
                <LuInfo size={17} aria-hidden /> Select a customer for maintenance meals. Choose a weight
                change and goal to compare plans.
              </>
            )}
          </div>
          {measured && (
            <div className="compare">
              <Suggestions
                title="Maintenance"
                target={protein}
                meals={mealsFor('Maintenance', protein)}
                empty="Add meals with protein to the Maintenance category."
              />
              <Suggestions
                title={goal ? direction : 'Goal meals'}
                target={goal}
                meals={mealsFor(direction, goal)}
                empty={
                  goal
                    ? 'Add meals with protein to the ' + direction + ' category.'
                    : 'Choose a weight change and goal to compare meals.'
                }
              />
            </div>
          )}
          <details className="method">
            <summary>
              How estimates work <LuChevronDown size={16} aria-hidden />
            </summary>
            <p>
              GymFuel multiplies current weight by 1.6 g/kg for maintenance, 2.1 for gain and 1.5 for
              loss. The selected change in kg is a reference for your discussion. It doesn’t change these
              factors.
            </p>
            <p>
              Suggestions use each food once per list. Check dietary preferences, allergies and medical
              needs separately. BMI is an adult screening measure. Review these planning estimates with a
              qualified professional.
            </p>
          </details>
        </>
      )}
    </section>
  );
}
