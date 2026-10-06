import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api, { apiError } from '../lib/api';
import '../styles/FuelLogin.css';
export default function Signup() {
  const [form,setForm] = useState({username:'',email:'',password:''});
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { document.title = 'Create an account · GymFuel'; },[]);
  const submit = async event => {
    event.preventDefault(); if (busy) return; setError('');
    if (new TextEncoder().encode(form.password).length > 72) { setError('Use a password of at most 72 UTF-8 bytes.');return; }
    setBusy(true);
    try { await api.post('/api/auth/register',{...form,username:form.username.trim(),email:form.email.trim()});navigate('/',{state:{registered:true},replace:true}); }
    catch (failure) { setError(apiError(failure)); }
    finally { setBusy(false); }
  };
  return <div className="fuel-login"><header className="fuel-nav"><Link className="fuel-brand" to="/"><span className="fuel-brand__mark" aria-hidden="true">ϟ</span>GymFuel<span className="brand-dot">.</span></Link><Link className="fuel-nav__link" to="/">Sign in ↗</Link></header><main className="signup-layout"><section className="signup-story"><p className="fuel-eyebrow">MAKE ROOM FOR PROGRESS</p><h1>Better plans.<br /><em>Stronger routines.</em></h1><p>Your customers, nutrition library, and meal plans. One place to make the daily work a little simpler.</p><ol><li><span>01</span>Keep customer details close.</li><li><span>02</span>Build a useful food library.</li><li><span>03</span>Plan with a clearer picture.</li></ol><Link to="/">← Back to GymFuel</Link></section><section className="fuel-form-card" aria-labelledby="signup-title"><p className="fuel-form-kicker">YOUR WORKSPACE STARTS HERE</p><h2 id="signup-title">Create an account.</h2><p className="fuel-form-subtitle">Join the GymFuel shared coaching workspace.</p><form onSubmit={submit} aria-busy={busy}>{error && <p role="alert" className="fuel-error">{error}</p>}{[['username','Your name','text','name'],['email','Email address','email','email'],['password','Password','password','new-password']].map(([key,label,type,complete]) => <div className="fuel-field" key={key}><label htmlFor={`signup-${key}`}>{label}</label><input id={`signup-${key}`} name={key} type={type} autoComplete={complete} required disabled={busy} minLength={key === 'password' ? 8 : key === 'username' ? 3 : undefined} maxLength={key === 'password' ? 72 : 150} value={form[key]} onChange={event => setForm({...form,[key]:event.target.value})} aria-describedby={key === 'password' ? 'password-hint' : undefined} /></div>)}<p id="password-hint" className="fuel-form-subtitle">Use at least 8 characters for your password.</p><button className="fuel-submit" type="submit" disabled={busy}><span>{busy ? 'Creating account…' : 'Create account'}</span><span aria-hidden="true">→</span></button></form><p className="fuel-form-signup">Already have an account? <Link to="/">Sign in</Link></p></section></main><footer className="fuel-footer"><span>© {new Date().getFullYear()} GymFuel</span><span>Built for the work you put in.</span></footer></div>;
}
