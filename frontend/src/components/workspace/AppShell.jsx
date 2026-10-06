import React, { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createTheme, ThemeProvider, Drawer } from '@mui/material';
import { logout } from '../../redux/authSlice';
import '../../styles/theme-3d.css';

const routes = [ ['/dashboard', 'Overview', '◫'], ['/customers', 'Customers', '♧'], ['/nutrition', 'Nutrition library', '◇'], ['/dietcategory', 'Diet categories', '▦'], ['/diet', 'Meal plans', '≡'], ['/profile', 'My profile', '◎'] ];
const theme = createTheme({ palette: { mode: 'dark', primary: { main: '#79aaff' }, background: { paper: '#141e2f', default: '#0a101c' }, text: { primary: '#edf2fc', secondary: '#a5b2c9' } }, typography: { fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif', button: { textTransform: 'none', fontWeight: 650 } }, shape: { borderRadius: 12 }, components: { MuiDialog: { defaultProps: { fullWidth: true, maxWidth: 'sm' } }, MuiButton: { defaultProps: { disableElevation: true } } } });

export default function AppShell() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const username = useSelector(state => state.auth.username) || 'Coach';
  const [open, setOpen] = useState(false);
  const title = routes.find(([path]) => path === location.pathname)?.[1] || 'Workspace';
  useEffect(() => { document.title = `${title} · GymFuel`; setOpen(false); window.scrollTo(0, 0); }, [title]);
  const navigation = <><NavLink to="/dashboard" className="workspace-brand"><span aria-hidden="true">ϟ</span> GymFuel<span className="brand-dot">.</span></NavLink><p className="nav-label">YOUR WORKSPACE</p><nav aria-label="Main navigation">{routes.map(([path, label, icon]) => <NavLink key={path} to={path} onClick={() => setOpen(false)}><span aria-hidden="true">{icon}</span>{label}</NavLink>)}</nav><div className="sidebar-note"><span className="eyebrow">ONE DAY AT A TIME</span><p>Good plans.<br />Consistent progress.</p><span>Built for the work you put in.</span></div></>;
  return <ThemeProvider theme={theme}><div className="workspace"><a className="skip-link" href="#workspace-main">Skip to content</a><aside className="workspace-sidebar">{navigation}</aside><Drawer open={open} onClose={() => setOpen(false)} PaperProps={{ sx: { width: 270, p: 3 } }}><button className="quiet-button drawer-close" onClick={() => setOpen(false)}>Close menu ×</button><div className="mobile-navigation">{navigation}</div></Drawer><div className="workspace-content"><header className="workspace-topbar"><button className="quiet-button menu-toggle" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(true)}>☰</button><span className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>{title}</strong></span><div className="account-actions"><NavLink to="/profile" aria-label="My profile" className="avatar">{username.slice(0, 1).toUpperCase()}</NavLink><button className="quiet-button" onClick={() => { dispatch(logout()); navigate('/', { replace: true }); }}>Sign out</button></div></header><main id="workspace-main" tabIndex={-1}><Suspense fallback={<div className="empty-state" role="status">Loading your workspace…</div>}><Outlet /></Suspense></main><footer className="workspace-footer"><span>GymFuel / Coach workspace</span><span>Consistency starts here.</span></footer></div></div></ThemeProvider>;
}
