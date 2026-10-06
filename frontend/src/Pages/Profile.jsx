import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { PageHeading } from '../components/workspace/ResourcePage';
export default function Profile() {
  const { username,email } = useSelector(state => state.auth);
  return <section><PageHeading title="Your profile" description="The account behind your coaching workspace." /><div className="panel profile-panel"><div className="avatar profile-avatar" aria-hidden="true">{(username || 'G').slice(0,1).toUpperCase()}</div><dl className="profile-details"><dt>Name</dt><dd>{username || 'Not available — sign in again'}</dd><dt>Email address</dt><dd>{email || 'Not available — sign in again'}</dd><dt>Workspace</dt><dd>GymFuel shared workspace</dd></dl><p>Manage your customers, nutrition library, and meal plans from one place.</p><Link className="quiet-button" to="/dashboard">Back to overview →</Link></div></section>;
}
