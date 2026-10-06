import React, { useCallback, useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useSearchParams } from 'react-router-dom';
import ResourcePage from '../components/workspace/ResourcePage';
import { fetchDiets, createDiet, updateDiet, deleteDiet } from '../features/customers/dietSlice';
import { fetchDietCategories } from '../features/customers/dietCategorySlice';
import { validMeal } from '../lib/planning';
const select = state => state.diets.diets;
export default function Diet() {
  const dispatch = useDispatch();
  const categories = useSelector(state => state.dietCategories.categories);
  const [params,setParams] = useSearchParams();
  const active = params.get('category') || '';
  const [categoryError,setCategoryError] = useState('');
  const [categoryLoading,setCategoryLoading] = useState(true);
  const loadCategories = useCallback(async () => {
    setCategoryError('');setCategoryLoading(true);
    try { await dispatch(fetchDietCategories()).unwrap(); } catch { setCategoryError('Categories could not be loaded.'); } finally { setCategoryLoading(false); }
  },[dispatch]);
  useEffect(() => { loadCategories(); },[loadCategories]);
  const config = {
    title:'Meal plans',singular:'Meal',description:'Turn ingredients into intention. Build a practical library for every goal.',emptyText:'Add meals to your categories, then explore suggestions from the overview.',
    select,fetch:fetchDiets,create:createDiet,update:updateDiet,remove:deleteDiet,name:record => record.foodItem,search:record => `${record.foodItem} ${record.mealType} ${record.notes || ''}`,
    badge:record => categories.find(category => category._id === record.category)?.name || 'Uncategorized',disabled:!categories.length || categoryLoading,
    empty:{mealType:'',foodItem:'',servingSize:'',calories:'',protein:'',carbs:'',fats:'',fiber:'',notes:'',category:active},
    validate:record => validMeal(record) ? null : 'Complete every required field. Nutrition values can be zero, but cannot be negative.',
    fields:[{key:'foodItem',label:'Food name',wide:true},{key:'mealType',label:'Meal type',options:['Breakfast','Snack','Lunch','Dinner']},{key:'category',label:'Diet category',options:categories.map(category => [category._id,category.name])},{key:'servingSize',label:'Serving size'},...['calories','protein','carbs','fats','fiber'].map(key => ({key,label:`${key[0].toUpperCase()+key.slice(1)} (${key === 'calories' ? 'kcal' : 'g'})`,type:'number'})),{key:'notes',label:'Notes',type:'textarea',optional:true,wide:true}],
    render:record => <><p>{record.mealType} · {record.servingSize}</p><dl className="macro-grid">{[['Protein',record.protein],['Carbs',record.carbs],['Fat',record.fats]].map(([name,value]) => <div key={name}><dt>{name}</dt><dd>{value}<small> g</small></dd></div>)}</dl><div className="detail-list">{record.calories} kcal · {record.fiber} g fiber</div>{record.notes && <p>{record.notes}</p>}</>
  };
  return <ResourcePage config={config} filter={record => !active || record.category === active} toolbar={<>{categoryError && <p role="alert" className="workspace-error">{categoryError}<button className="quiet-button" onClick={loadCategories}>Retry categories</button></p>}{!categoryLoading && !categoryError && !categories.length && <p className="save-notice"><Link to="/dietcategory">Create a category</Link> before adding your first meal.</p>}<div className="filter-tabs" aria-label="Filter by diet category"><button className="quiet-button" aria-pressed={!active} onClick={() => setParams({})}>All meals</button>{categories.map(category => <button className="quiet-button" key={category._id} aria-pressed={active === category._id} onClick={() => setParams({category:category._id})}>{category.name}</button>)}</div></>} />;
}
