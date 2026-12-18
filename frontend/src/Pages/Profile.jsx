import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { LuCopy, LuArrowRight, LuCheck, LuUsers } from 'react-icons/lu';
import { Notice } from '../components/ui';
import { PageHeading } from '../components/workspace/ResourcePage';
import '../styles/profile.css';

export default function Profile() {
  const { username, email } = useSelector((s) => s.auth);
  const [copied, setCopied] = useState(null);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      setCopied(false);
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
              {copied ? <LuCheck /> : <LuCopy />}
              {copied ? 'Copied' : 'Copy email address'}
            </button>
          )}
          {copied !== null && (
            <Notice kind={copied ? 'good' : 'bad'}>
              {copied ? 'Email address copied.' : 'Select your email address above to copy it manually.'}
            </Notice>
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
