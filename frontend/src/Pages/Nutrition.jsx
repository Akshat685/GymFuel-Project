import React from 'react';
import ResourcePage from '../components/workspace/ResourcePage';
import { fetchNutrition, createNutrition, updateNutrition, deleteNutrition } from '../features/customers/nutritionSlice';
const numeric = (key,label,optional = false) => ({key,label,type:'number',optional});
const config = {
  title:'Nutrition library',singular:'Nutrition item',description:'Know what goes into every plan. A clear view of the foods you use.',emptyText:'Add a food with its serving size and nutritional values.',
  select:state => state.nutrition.items,fetch:fetchNutrition,create:createNutrition,update:data => updateNutrition({id:data._id,data}),remove:deleteNutrition,
  name:record => record.foodItem, search:record => `${record.foodItem} ${record.category} ${record.foodType}`,badge:record => record.category,
  empty:{foodItem:'',protein:'',carbs:'',fats:'',calories:'',servingSize:'',category:'',dietaryRestrictions:[],micronutrients:{calcium:'',iron:''},fiber:'',sugar:'',foodType:''},
  fields:[{key:'foodItem',label:'Food name',wide:true},{key:'servingSize',label:'Serving size'},{key:'category',label:'Food category',options:['Vegetable','Fruit','Meat','Dairy','Grains','Nuts','Other']},{key:'foodType',label:'Food type',options:['Veg','Non-Veg']},numeric('calories','Calories (kcal)'),numeric('protein','Protein (g)'),numeric('carbs','Carbohydrates (g)'),numeric('fats','Fat (g)'),numeric('fiber','Fiber (g)',true),numeric('sugar','Sugar (g)',true),numeric('micronutrients.calcium','Calcium (mg)',true),numeric('micronutrients.iron','Iron (mg)',true),{key:'dietaryRestrictions',label:'Dietary restrictions',type:'checkboxes',optional:true,choices:['Vegan','Vegetarian','Gluten-Free','Dairy-Free','Nut-Free','None']}],
  render:record => <><p>{record.servingSize} · {record.foodType}</p><dl className="macro-grid">{[['Protein',record.protein,'g'],['Carbs',record.carbs,'g'],['Fat',record.fats,'g']].map(([name,value,unit]) => <div key={name}><dt>{name}</dt><dd>{value}<small> {unit}</small></dd></div>)}</dl><div className="detail-list">{record.calories} kcal per serving<br />Fiber {record.fiber ?? '—'} g · Sugar {record.sugar ?? '—'} g<br />Calcium {record.micronutrients?.calcium ?? '—'} mg · Iron {record.micronutrients?.iron ?? '—'} mg<br />{record.dietaryRestrictions?.join(', ') || 'No restrictions recorded'}</div></>
};
export default function Nutrition() { return <ResourcePage config={config} />; }
