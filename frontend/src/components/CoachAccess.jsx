import React, { useEffect, useState, useRef } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  LuArrowDown,
  LuArrowRight,
  LuArrowUp,
  LuEye,
  LuEyeOff,
  LuLock,
  LuMail,
  LuUser,
  LuLoader2,
} from 'react-icons/lu';
import { login, signup, clearError } from '../redux/authSlice';
import FuelHero from './fuel/FuelHero';
import { Brand, Notice } from './ui';
import '../styles/FuelLogin.css';

function AccessField({ id, label, icon: Icon, children, ...props }) {
  return (
    <div className="access-field">
      <label htmlFor={id}>{label}</label>
      <div>
        <Icon size={19} aria-hidden />
        <input required id={id} {...props} />
        {children}
      </div>
    </div>
  );
}

function Workflow() {
  return (
    <section className="workflow" id="workflow" aria-label="Inside GymFuel">
      <ol>
        <li>
          <span className="kicker">01 / Customers</span>
          <h2>Start with their goals.</h2>
          <p>Review measurements, food preferences and membership dates before a session.</p>
        </li>
        <li>
          <span className="kicker">02 / Nutrition</span>
          <h2>Know each serving.</h2>
          <p>Look up calories, protein, carbs and fat in your team’s food library.</p>
        </li>
        <li>
          <span className="kicker">03 / Planner</span>
          <h2>Compare meal options.</h2>
          <p>Explore meals for maintenance and a weight goal side by side.</p>
        </li>
      </ol>
    </section>
  );
}

export default function CoachAccess({ registering = false }) {
  const { state, hash } = useLocation();
  const navigationType = useNavigationType();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const busy = useSelector((s) => s.auth.loading);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const title = registering ? 'Create an account.' : 'Welcome back.';
  const action = registering ? 'Create account' : 'Sign in';
  // A native skip link changes the hash and may clear the router's location state.
  const from = useRef(
    typeof state?.from === 'string' &&
      /^\/(dashboard|profile|diet|dietcategory|nutrition|customers)([?#]|$)/.test(state.from)
      ? state.from
      : '/dashboard',
  ).current;
  useEffect(() => {
    document.title = action + ' · GymFuel';
    dispatch(clearError());
  }, [action, dispatch]);

  useEffect(() => {
    if (navigationType !== 'POP' && !hash) window.scrollTo(0, 0);
  }, [navigationType, hash]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setSubmitted(true);
    const fields = new FormData(event.currentTarget);
    const username = fields.get('username')?.trim();
    const email = fields.get('email').trim();
    const password = fields.get('password');
    if (registering && username.length < 3)
      return setError('Enter at least 3 characters for your name.');
    if (registering && new TextEncoder().encode(password).length > 72)
      return setError(
        'Shorten your password to 72 bytes or fewer. Some characters use more than one byte.',
      );
    const request = registering ? signup : login;
    const result = await dispatch(
      request(registering ? { username, email, password } : { email, password }),
    );
    if (request.fulfilled.match(result)) {
      if (registering) navigate('/', { state: { registered: true, from }, replace: true });
      else navigate(from, { replace: true });
    } else
      setError(
        typeof result.payload === 'string'
          ? result.payload
          : 'We couldn’t complete your request. Try again.',
      );
  }
  return (
    <div className="fuel-login">
      <a className="skip" href="#fuel-signin">
        {registering ? 'Skip to registration' : 'Skip to sign in'}
      </a>
      <main className="access">
        <div className={registering ? 'campaign registration' : 'campaign'}>
          <Brand />
          <FuelHero />
          <div className="headline">
            <p>{registering ? 'Better plans.' : 'Less admin.'}</p>
            <p>{registering ? 'Stronger habits.' : 'More coaching.'}</p>
          </div>
        </div>
        <section id="fuel-signin" tabIndex={-1} aria-labelledby="signin-heading">
          <div className="access-content">
            <p className="kicker">Coach workspace</p>
            <h1 id="signin-heading">{title}</h1>
            <p>
              {registering
                ? 'Join the shared GymFuel workspace. All accounts can view and edit the same records.'
                : 'Sign in to manage customers and meal plans.'}
            </p>
            {!registering && !submitted && state?.registered && (
              <Notice kind="good">Account created. Sign in to get started.</Notice>
            )}
            <form onSubmit={submit} aria-busy={busy}>
              {registering && (
                <AccessField
                  icon={LuUser}
                  id="signup-username"
                  name="username"
                  label="Your name"
                  autoComplete="name"
                  minLength={3}
                  maxLength={150}
                  placeholder="Full name"
                  disabled={busy}
                />
              )}
              <AccessField
                icon={LuMail}
                id="fuel-email"
                name="email"
                label="Email address"
                type="email"
                autoComplete={registering ? 'email' : 'username'}
                maxLength={registering ? 150 : undefined}
                placeholder="you@example.com"
                disabled={busy}
              />
              <AccessField
                icon={LuLock}
                id="fuel-password"
                name="password"
                label="Password"
                type={visible ? 'text' : 'password'}
                autoComplete={registering ? 'new-password' : 'current-password'}
                minLength={registering ? 8 : undefined}
                maxLength={registering ? 72 : undefined}
                placeholder={registering ? 'Choose a password' : 'Enter your password'}
                aria-describedby={registering ? 'password-hint' : undefined}
                disabled={busy}
              >
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  aria-pressed={visible}
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? <LuEyeOff size={19} /> : <LuEye size={19} />}
                </button>
              </AccessField>
              {registering && <small id="password-hint">Use at least 8 characters.</small>}
              {error && <Notice kind="bad">{error}</Notice>}
              <button className="btn fuel-submit" type="submit" disabled={busy}>
                {busy ? (
                  <>
                    <LuLoader2 className="spinner" aria-hidden />
                    {registering ? 'Creating account…' : 'Signing in…'}
                  </>
                ) : (
                  <>
                    {action}
                    <LuArrowRight className="arrow" size={21} aria-hidden />
                  </>
                )}
              </button>
            </form>
            <p className="alternate">
              {registering ? 'Already have an account?' : 'New to GymFuel?'}{' '}
              <Link state={{ from }} to={registering ? '/' : '/signup'} className="text-link">
                {registering ? 'Sign in' : 'Create an account'}
              </Link>
            </p>
          </div>
          <a className="inside" href="#workflow">
            Inside GymFuel <LuArrowDown aria-hidden />
          </a>
        </section>
      </main>
      <Workflow />
      <footer className="fuel-footer">
        <span>© {new Date().getFullYear()} GymFuel</span>
        <a className="text-link" href="#fuel-signin">
          Back to {registering ? 'registration' : 'sign in'} <LuArrowUp aria-hidden />
        </a>
      </footer>
    </div>
  );
}
