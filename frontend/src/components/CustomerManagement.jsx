import React from 'react';
import ResourcePage from './workspace/ResourcePage';
import { fetchCustomers, createCustomer, updateCustomer, deleteCustomer } from '../features/customers/customerSlice';
const field = (key, label, extra = {}) => ({ key, label, ...extra });
const date = value => value ? new Date(value).toLocaleDateString(undefined, { year:'numeric',month:'short',day:'numeric' }) : '—';
const config = {
  title:'Customers', singular:'Customer', description:'The people behind the progress. Keep their goals and details together.',
  emptyText:'Add your first customer to start building a useful plan.',
  select:state => state.customers.customers, fetch:fetchCustomers, create:createCustomer,
  update:customer => updateCustomer({ id:customer._id, customer }), remove:deleteCustomer,
  name:record => record.name, search:record => `${record.name} ${record.email} ${record.goal}`,
  empty:{ name:'',email:'',phone:'',age:'',gender:'',subscription:'',startDate:'',endDate:'',goal:'',height:'',weight:'',emergencyContact:{name:'',phone:''},medicalConditions:'',dietPreference:'' },
  validate:record => record.endDate < record.startDate ? 'End date must be on or after the start date.' : null,
  fields:[field('name','Full name'),field('email','Email address',{type:'email'}),field('phone','Phone number',{type:'tel'}),field('age','Age (years)',{type:'number',min:1}),field('gender','Gender',{options:['Male','Female','Other']}),field('subscription','Subscription'),field('startDate','Start date',{type:'date'}),field('endDate','End date',{type:'date'}),field('goal','Goal',{options:['Weight Gain','Weight Loss','Maintenance']}),field('dietPreference','Diet preference',{options:['Veg','Non-Veg']}),field('height','Height (cm)',{type:'number',min:1}),field('weight','Weight (kg)',{type:'number',min:1}),field('emergencyContact.name','Emergency contact name'),field('emergencyContact.phone','Emergency contact phone',{type:'tel'}),field('medicalConditions','Medical conditions / notes',{type:'textarea',optional:true,wide:true})],
  table:true,
  columns:[{label:'Customer',render:record => <><strong>{record.name}</strong><small>{record.email}</small></>},{label:'Goal',render:record => <>{record.goal}<small>{record.dietPreference}</small></>},{label:'Membership',render:record => <>{record.subscription}<small>{date(record.startDate)} – {date(record.endDate)}</small></>},{label:'Measurements',render:record => <>{record.height} cm · {record.weight} kg<small>{record.age} years · {record.gender}</small></>},{label:'Contact',render:record => record.phone},{label:'Emergency contact',render:record => <>{record.emergencyContact?.name}<small>{record.emergencyContact?.phone}</small></>},{label:'Medical notes',render:record => record.medicalConditions || 'None recorded'}]
};
export default function CustomerManagement() { return <ResourcePage config={config} />; }
