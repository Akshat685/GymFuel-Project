import React from 'react';
import { Link } from 'react-router-dom';
import ResourcePage from '../components/workspace/ResourcePage';
import { fetchDietCategories, addCategory, updateCategory, deleteCategory } from '../features/customers/dietCategorySlice';
const config = {
  title:'Diet categories',singular:'Category',description:'Give your meal library a little structure. Organize it around the goals you coach.',emptyText:'Create categories such as Maintenance, Weight Gain, or Weight Loss.',
  select:state => state.dietCategories.categories,fetch:fetchDietCategories,create:addCategory,update:record => updateCategory({id:record._id,updatedCategory:{name:record.name,description:record.description}}),remove:deleteCategory,
  name:record => record.name,search:record => `${record.name} ${record.description}`,badge:() => 'COLLECTION',empty:{name:'',description:''},
  fields:[{key:'name',label:'Category name',wide:true},{key:'description',label:'Description',type:'textarea',wide:true}],
  render:record => <><p>{record.description}</p><Link className="category-link" to={`/diet?category=${encodeURIComponent(record._id)}`}>Explore meals →</Link></>
};
export default function DietCategory() { return <ResourcePage config={config} />; }
