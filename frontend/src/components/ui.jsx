import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LuAlertCircle, LuCheckCircle2, LuInfo, LuLoader2 } from 'react-icons/lu';

export function Brand({ to = '/' }) {
  return (
    <Link to={to} aria-label="GymFuel home" className="brand">
      <img src="/mark.svg" width="37" height="34" alt="" />
      GYMFUEL
    </Link>
  );
}

export function Notice({ kind = 'info', children, action }) {
  const Icon = kind === 'good' ? LuCheckCircle2 : kind === 'info' ? LuInfo : LuAlertCircle;
  return (
    <div className={'notice ' + kind} role={kind === 'bad' ? 'alert' : 'status'}>
      <Icon aria-hidden size={18} />
      <span>{children}</span>
      {action}
    </div>
  );
}

export function Busy({ children = 'Opening GymFuel…' }) {
  return (
    <div className="busy" role="status">
      <LuLoader2 className="spinner" size={20} aria-hidden />
      {children}
    </div>
  );
}

export function RouteMessage({ failed = false }) {
  useEffect(() => {
    document.title = (failed ? 'Page interrupted' : 'Page not found') + ' · GymFuel';
  }, [failed]);
  return (
    <main className="route-message">
      <Brand />
      <span className="kicker">{failed ? 'Page interrupted' : 'Error 404'}</span>
      <h1>{failed ? 'This page couldn’t load.' : 'Page not found.'}</h1>
      <p>
        {failed
          ? 'Check your connection, then reload the page.'
          : 'Check the address or return to your coaching workspace.'}
      </p>
      {failed ? (
        <button className="btn" onClick={() => window.location.reload()}>
          Reload page
        </button>
      ) : (
        <Link className="btn" to="/dashboard">
          Open workspace
        </Link>
      )}
    </main>
  );
}
