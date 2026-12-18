import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import CursorImageTrail from '../unlumen-ui/CursorImageTrail';
import {
  LuArrowDown,
  LuArrowUpRight,
  LuArrowRight,
  LuUsers,
  LuApple,
  LuLayers,
  LuUtensils,
} from 'react-icons/lu';
const images = ['/trail/strength.svg', '/trail/nutrition.svg', '/trail/fuel.svg'];

function Distribution({ categories, diets, loading, error }) {
  const counts = new Map();
  for (const meal of diets) counts.set(meal.category, (counts.get(meal.category) || 0) + 1);
  const grouped = categories
    .map((c) => ({ ...c, count: counts.get(c._id) || 0 }))
    .sort((a, b) => b.count - a.count);
  const [highlight, setHighlight] = useState(null);
  const shown =
    grouped.length <= 4
      ? grouped
      : grouped.slice(0, 3).concat({
          name: 'Other categories',
          count: grouped.slice(3).reduce((n, c) => n + c.count, 0),
        });
  const total = shown.reduce((n, c) => n + c.count, 0);
  const selected = shown[highlight];
  const colors = ['#204fd0', '#aacd3f', '#f89b50', '#78877b'];
  let offset = 0;
  const stops = shown.flatMap(({ count }, i) => {
    if (!count) return [];
    const begin = offset;
    offset += (100 * count) / total;
    const gap = total === count ? 0 : Math.min(0.9, (offset - begin) / 6);
    const color = selected && highlight !== i ? '#e4e9e1' : colors[i];
    return [
      color + ' ' + begin + '% ' + (offset - gap) + '%',
      'white ' + (offset - gap) + '% ' + offset + '%',
    ];
  });
  return (
    <section className="panel distribution">
      <h2>Meals by category</h2>
      {loading || error ? (
        <p role="status">{loading ? 'Loading your library…' : 'Library unavailable.'}</p>
      ) : grouped.length ? (
        <div className="breakdown">
          <div
            className="meal-ring"
            aria-hidden
            style={{ background: total ? 'conic-gradient(' + stops.join(',') + ')' : undefined }}
          >
            <div>
              <strong>{selected?.count ?? total}</strong>
              <span>
                {selected && total
                  ? Math.round((selected.count / total) * 100) + '%'
                  : total === 1
                    ? 'Meal'
                    : 'Meals'}
              </span>
            </div>
          </div>
          <ul>
            {shown.map(({ name, count, _id }, i) => (
              <li key={_id || 'others'}>
                <Link
                  to={_id ? '/diet?category=' + encodeURIComponent(_id) : '/dietcategory'}
                  onMouseEnter={() => setHighlight(i)}
                  onFocus={() => setHighlight(i)}
                  onMouseLeave={() => setHighlight(null)}
                  onBlur={() => setHighlight(null)}
                >
                  <span style={{ background: colors[i] }} />
                  <span>{name}</span>
                  <strong>{count}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div>
          <strong>Build your first collection</strong>
          <p>Group meals by goal to start planning.</p>
        </div>
      )}
      <Link className="text-link chart-link" to="/dietcategory">
        {grouped.length > 4 ? 'View all categories' : 'Manage categories'}
        <LuArrowRight aria-hidden />
      </Link>
    </section>
  );
}

export default function VisionOverview({
  username,
  customers,
  nutrition,
  categories,
  diets,
  loading,
  error,
}) {
  const setup = [
    { label: 'Customers', count: customers.length, href: '/customers', icon: LuUsers },
    { label: 'Nutrition items', count: nutrition.length, href: '/nutrition', icon: LuApple },
    { label: 'Diet categories', count: categories.length, href: '/dietcategory', icon: LuLayers },
    { label: 'Meals', count: diets.length, href: '/diet', icon: LuUtensils },
  ];
  const ready = setup.filter((item) => item.count > 0).length;
  const next = setup.find((item) => !item.count);
  const pending = loading || error;
  const percent = pending ? 0 : ready * 25;
  const first = username.trim().split(/\s/)[0] || 'Coach';
  const date = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  return (
    <>
      <div className="daily">
        <CursorImageTrail className="vision-welcome" items={images}>
          <div className="page-heading">
            <div>
              <p className="kicker">{date}</p>
              <h1 aria-label={'Welcome back, ' + first + '.'}>
                Welcome back,
                <br />
                <span>{first}.</span>
              </h1>
              <a href="#session-planner" className="btn light">
                Open session planner <LuArrowDown aria-hidden />
              </a>
            </div>
          </div>
        </CursorImageTrail>
        <Distribution {...{ categories, diets, loading, error }} />
      </div>
      <section className="counts panel" aria-label="Workspace readiness">
        {setup.map(({ label, count, href, icon: Icon }) => (
          <Link key={href} to={href}>
            <span className="stat-symbol">
              <Icon aria-hidden size={22} />
            </span>
            <span className="stat-value">
              <strong>{pending ? '—' : count}</strong>
              {label}
            </span>
            <LuArrowUpRight aria-hidden />
          </Link>
        ))}
        <Link className="setup" to={next?.href || '/diet'}>
          <span className="readiness-gauge" style={{ '--progress': percent + '%' }}>
            <strong>{pending ? '—' : percent + '%'}</strong>
          </span>
          <div>
            <b>
              {pending ? 'Workspace setup' : ready === 4 ? 'Setup complete' : ready + ' of 4 started'}
            </b>
            <small>
              {pending ? 'Awaiting data' : next ? 'Continue setup' : 'Explore meals'}{' '}
              <LuArrowRight aria-hidden />
            </small>
          </div>
        </Link>
      </section>
    </>
  );
}
