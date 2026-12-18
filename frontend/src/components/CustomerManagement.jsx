import { LuUsers } from 'react-icons/lu';
import React from 'react';
import ResourcePage from './workspace/ResourcePage';
import {
  fetchCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '../features/customers/customerSlice';
const field = (key, label, extra = {}) => ({ key, label, ...extra });
const config = {
  kind: 'people',
  icon: LuUsers,
  eyebrow: 'Directory',
  placeholder: 'Search by name, email or phone',
  facet: { key: 'goal', label: 'goals', values: ['Maintenance', 'Weight Loss', 'Weight Gain'] },
  title: 'Customers',
  singular: 'Customer',
  description: 'Select a name to see contact details, membership dates and coaching notes.',
  emptyText: 'Add your first customer to start building a useful plan.',
  select: (state) => state.customers.customers,
  fetch: fetchCustomers,
  create: createCustomer,
  update: (customer) => updateCustomer({ id: customer._id, customer }),
  remove: deleteCustomer,
  name: (record) => record.name,
  search: (record) => `${record.name} ${record.email} ${record.phone} ${record.goal}`,
  empty: {
    name: '',
    email: '',
    phone: '',
    age: '',
    gender: '',
    subscription: '',
    startDate: '',
    endDate: '',
    goal: '',
    height: '',
    weight: '',
    emergencyContact: { name: '', phone: '' },
    medicalConditions: '',
    dietPreference: '',
  },
  validate: (record) =>
    record.endDate < record.startDate ? 'End date must be on or after the start date.' : null,
  fields: [
    field('name', 'Full name', { section: 'Personal details', placeholder: 'First and last name' }),
    field('email', 'Email address', { type: 'email', placeholder: 'name@example.com' }),
    field('phone', 'Phone number', { type: 'tel', span: 'third' }),
    field('age', 'Age (years)', { type: 'number', min: 1, span: 'third' }),
    field('gender', 'Gender', { span: 'third', options: ['Male', 'Female', 'Other'] }),
    field('subscription', 'Subscription', {
      section: 'Membership',
      span: 'third',
      placeholder: 'e.g. Quarterly',
    }),
    field('startDate', 'Start date', { type: 'date', span: 'third' }),
    field('endDate', 'End date', { type: 'date', span: 'third' }),
    field('goal', 'Goal', {
      section: 'Coaching details',
      options: ['Weight Gain', 'Weight Loss', 'Maintenance'],
    }),
    field('dietPreference', 'Diet preference', {
      placeholder: 'Choose diet',
      options: [
        ['Veg', 'Vegetarian'],
        ['Non-Veg', 'Non-vegetarian'],
      ],
    }),
    field('height', 'Height (cm)', { type: 'number', min: 1 }),
    field('weight', 'Weight (kg)', { type: 'number', min: 1 }),
    field('emergencyContact.name', 'Emergency contact name', { section: 'Emergency contact and notes' }),
    field('emergencyContact.phone', 'Emergency contact phone', { type: 'tel' }),
    field('medicalConditions', 'Medical conditions / notes', {
      type: 'textarea',
      optional: true,
      placeholder: 'Add relevant notes for the next session',
      wide: true,
    }),
  ],
  table: true,
};
export default function CustomerManagement() {
  return <ResourcePage config={config} />;
}
