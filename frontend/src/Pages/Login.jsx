import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../redux/authSlice';
import FuelHero from '../components/fuel/FuelHero';
import '../styles/FuelLogin.css';

function Icon({ name, size = 20 }) {
  const paths = {
    leaf: 'M20 4C8 2 2 8 5 16c6 7 16 0 15-12ZM5 19 15 9',
    plan: 'M6 4h12v17H6zM9 2h6v4H9zM9 11h6M9 15h4',
    progress: 'M4 20V12M10 20V8M16 20V4M3 20h18',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    lock: 'M6 10h12v11H6zM8 10V6a4 4 0 0 1 8 0v4',
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { document.title = 'GymFuel · Plan with intention'; }, []);
  const dispatch = useDispatch();
  const { error, loading } = useSelector((state) => state.auth);
  const handleLogin = async (event) => {
    event.preventDefault();
    const result = await dispatch(login({ email, password }));
    if (login.fulfilled.match(result)) {
      localStorage.setItem('token', result.payload.token);
      localStorage.setItem('email', result.payload.email);
      navigate('/dashboard');
    }
  };
  return <div className="fuel-login">
    <a className="fuel-skip" href="#fuel-signin">Skip to sign in</a>
    <header className="fuel-nav">
      <Link className="fuel-brand" to="/" aria-label="GymFuel home"><span className="fuel-brand__mark" aria-hidden="true">ϟ</span>GymFuel<span aria-hidden="true" style={{ color: 'var(--fuel-blue)' }}>.</span></Link>
      <nav className="fuel-nav__right" aria-label="Account"><span>The coaching workspace</span><Link className="fuel-nav__link" to="/signup">Join GymFuel <span aria-hidden="true">↗</span></Link></nav>
    </header>
    <main className="fuel-main">
      <section className="fuel-editorial" aria-labelledby="fuel-heading">
        <div className="fuel-eyebrow">GYMFUEL / COACHING, ORGANIZED</div>
        <h1 id="fuel-heading">Less admin.<br /><em>More coaching.</em></h1>
        <p className="fuel-intro">Customer records, nutrition, and meal planning. Everything you need before the next session.</p>
        <a className="fuel-mobile-signin" href="#fuel-signin">Go to sign in <span aria-hidden="true">↓</span></a><div className="fuel-object-label"><span>THE DAILY ESSENTIAL</span><span>01 / GYMFUEL</span></div><FuelHero />
        <div className="fuel-pillars">
          <div className="fuel-pillar"><Icon name="leaf" /><span>Nutrition library</span></div>
          <div className="fuel-pillar"><Icon name="plan" /><span>Thoughtful plans</span></div>
          <div className="fuel-pillar"><Icon name="progress" /><span>Customer care</span></div>
        </div>
      </section>
      <section id="fuel-signin" aria-labelledby="signin-heading" tabIndex={-1}>
        <div className="fuel-form-card">
          <p className="fuel-form-kicker">YOUR WORKSPACE</p>
          <h2 id="signin-heading">Welcome back.</h2>
          <p className="fuel-form-subtitle">Sign in to manage your customers and plans.</p>
          {location.state?.registered && <p role="status" className="fuel-success">Account created. Sign in to get started.</p>}
          <form onSubmit={handleLogin} aria-busy={loading}>
            {error && <p role="alert" className="fuel-error">{typeof error === 'string' ? error : 'Unable to sign in. Please try again.'}</p>}
            <div className="fuel-field"><label htmlFor="fuel-email">Email address</label><input id="fuel-email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></div>
            <div className="fuel-field"><label htmlFor="fuel-password">Password</label><div className="fuel-password"><input id="fuel-password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your password" /><button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)}><Icon name="eye" size={18} /></button></div></div>
            <button className="fuel-submit" type="submit" disabled={loading}><span>{loading ? 'Signing in…' : 'Sign in'}</span><span aria-hidden="true">→</span></button>
          </form>
          <p className="fuel-form-signup">New to GymFuel? <Link to="/signup">Create an account</Link></p>
        </div>
        <p className="fuel-form-note"><Icon name="lock" size={13} /> Your daily coaching workspace.</p>
      </section>
    </main>
    <section className="fuel-workflow" aria-labelledby="workflow-title"><div><p className="fuel-eyebrow">FROM FIRST SESSION TO DAILY PLAN</p><h2 id="workflow-title">A better prepared<br />coaching day.</h2><a href="#fuel-signin">Open your workspace ↗</a></div><ol><li><span>01 / PEOPLE</span><h3>Know your customers.</h3><p>Keep goals, membership details, and measurements in one organized view.</p></li><li><span>02 / NUTRITION</span><h3>Build your foundation.</h3><p>A practical food library with serving sizes, macros, and dietary details.</p></li><li><span>03 / PLANNING</span><h3>Make the next meal count.</h3><p>Group meals by goal and explore suggestions from the foods you already use.</p></li></ol></section>
    <footer className="fuel-footer"><span>© {new Date().getFullYear()} GymFuel</span><span>Built around your coaching day.</span></footer>
  </div>;
}
