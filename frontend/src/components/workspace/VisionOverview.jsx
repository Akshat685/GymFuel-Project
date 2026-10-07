import React from 'react';
import { Link } from 'react-router-dom';
import CursorImageTrail from '../unlumen-ui/CursorImageTrail';
import UiIcon from './UiIcon';
const images = ['/trail/strength.svg', '/trail/nutrition.svg', '/trail/fuel.svg'];

export default function VisionOverview({ username, customers, nutrition, categories, diets, loading, error }) {
  const setup = [
    { label: 'Customer records', count: customers.length, href: '/customers', icon: 'people' },
    { label: 'Nutrition library', count: nutrition.length, href: '/nutrition', icon: 'nutrition' },
    { label: 'Diet categories', count: categories.length, href: '/dietcategory', icon: 'category' },
    { label: 'Meal library', count: diets.length, href: '/diet', icon: 'meals' },
  ];
  const ready = setup.filter(item => item.count > 0).length;
  const unavailable = loading || error;
  const percent = unavailable ? 0 : ready * 25;
  const grouped = categories.map(category => ({ ...category, count: diets.filter(meal => meal.category === category._id).length })).sort((a,b) => b.count - a.count);
  const max = Math.max(1, ...grouped.map(item => item.count));
  return <div className="vision-overview">
    <CursorImageTrail items={images} className="vision-welcome">
      <div className="vision-welcome-content"><p className="eyebrow">YOUR DAILY ADVANTAGE</p><h2>Welcome back,<br /><span>{username.split(' ')[0]}.</span></h2><p>A stronger coaching day<br />starts with a clearer plan.</p><a className="vision-text-link" href="#session-planner">Open session planner <span aria-hidden="true">→</span></a></div>
      <div className="vision-orbit" aria-hidden="true"><div className="orbit-ring orbit-ring-one"/><div className="orbit-ring orbit-ring-two"/><div className="orbit-ring orbit-ring-three"/><div className="orbit-core">ϟ</div><span className="orbit-dot"/></div>
      <span className="trail-invitation" aria-hidden="true">MOVE TO EXPLORE / GYMFUEL</span>
    </CursorImageTrail>
    <section className="vision-readiness panel"><div className="vision-panel-heading"><h2>Workspace readiness</h2><span className="vision-small-icon"><UiIcon name="overview" /></span></div><p>Your foundation for planning</p><div className="readiness-gauge" style={{ '--progress': percent + '%' }}><div><strong>{unavailable ? '—' : percent + '%'}</strong><span>{unavailable ? 'Awaiting data' : ready + ' of 4 libraries started'}</span></div></div><Link className="vision-text-link" to={setup.find(item => !item.count)?.href || '/diet'}>{ready === 4 ? 'Explore your meal library' : 'Continue setting up'} <span aria-hidden="true">→</span></Link></section>
    <section className="vision-library panel"><div className="vision-panel-heading"><h2>Meal distribution</h2><span className="vision-small-icon"><UiIcon name="meals" /></span></div><p>Meals by category · current library</p>{unavailable ? <p className="vision-chart-empty">{loading ? 'Loading your library…' : 'Library data unavailable. Retry above.'}</p> : grouped.length ? <div className="distribution-chart">{grouped.slice(0,4).map(item => <div key={item._id}><div><span>{item.name}</span><strong>{item.count}</strong></div><div className="distribution-track"><span style={{width: item.count / max * 100 + '%'}} /></div></div>)}</div> : <div className="vision-chart-empty"><UiIcon name="category" size={28}/><strong>Build your first collection</strong><span>Organize meals around your customers’ goals.</span></div>}<Link className="vision-text-link" to="/dietcategory">Manage categories <span aria-hidden="true">→</span></Link></section>
    <div className="vision-setup-strip">{setup.map(item => <Link to={item.href} key={item.href}><UiIcon name={item.icon}/><span>{item.label}</span><strong>{unavailable ? '—' : item.count ? 'Ready' : 'Set up'} <span aria-hidden="true">↗</span></strong></Link>)}</div>
  </div>;
}
