import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { LuCopy, LuArrowRight, LuUsers } from 'react-icons/lu';
import { useToast } from '../components/Toast';
import { PageHeading } from '../components/workspace/ResourcePage';
import '../styles/profile.css';

export default function Profile() {
  const { username, email } = useSelector((s) => s.auth);
  const notify = useToast();
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      notify('Email address copied.');
    } catch {
      notify('Couldn’t copy the address. Select your email and copy it manually.', 'error');
    }
  }
  return (
    <section className="profile">
      <PageHeading
        eyebrow="Account"
        title="Your profile"
        description="Your sign-in details and workspace access."
      />
      <div className="profile-grid">
        <section className="panel">
          <header>
            <span className="avatar" aria-hidden>
              {(username || 'G').slice(0, 1).toUpperCase()}
            </span>
            <h2>{username || 'Name unavailable'}</h2>
          </header>
          <dl>
            <dt>Email address</dt>
            <dd>{email || 'Sign in again to restore your email.'}</dd>
          </dl>
          {email && (
            <button className="btn outline" onClick={copy}>
              <LuCopy /> Copy email address
            </button>
          )}
        </section>
        <section className="access-policy panel">
          <LuUsers size={28} aria-hidden />
          <h2>Shared workspace</h2>
          <p>
            All GymFuel accounts can view and change the same customers, foods, categories and meals.
          </p>
          <p>Use sample records here. Keep personal and medical information out of this shared space.</p>
          <Link className="btn light" to="/dashboard">
            Back to overview <LuArrowRight className="arrow" />
          </Link>
        </section>
      </div>
    </section>
  );
}
