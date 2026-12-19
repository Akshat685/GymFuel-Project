import React, { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { ThemeProvider, Dialog, Drawer, useMediaQuery } from '@mui/material';
import {
  LuApple,
  LuArrowUpRight,
  LuChevronRight,
  LuLayers,
  LuLayoutDashboard,
  LuLogOut,
  LuMenu,
  LuPanelLeftClose,
  LuPanelLeftOpen,
  LuUsers,
  LuUtensils,
  LuX,
} from 'react-icons/lu';
import { logout } from '../../redux/authSlice';
import { Brand, Busy } from '../ui';
import { useToast } from '../Toast';
import theme from '../../theme/visionTheme';
import '../../styles/directory.css';
import '../../styles/recordEditor.css';
import '../../styles/records.css';
import '../../styles/workspace.css';

const routes = [
  ['/dashboard', 'Overview', LuLayoutDashboard],
  ['/customers', 'Customers', LuUsers],
  ['/nutrition', 'Nutrition library', LuApple],
  ['/dietcategory', 'Diet categories', LuLayers],
  ['/diet', 'Meal plans', LuUtensils],
];

function Navigation({ close, collapsed, toggle }) {
  const username = useSelector((state) => state.auth.username) || 'Coach';
  return (
    <>
      <header>
        <Brand to="/dashboard" />
        {close && (
          <button className="icon-btn" aria-label="Close navigation" onClick={close}>
            <LuX size={22} />
          </button>
        )}
      </header>
      <nav aria-label="Main navigation">
        {routes.map(([path, label, Icon], i) => (
          <React.Fragment key={path}>
            {(i === 0 || i === 2) && (
              <span className="nav-section">{i === 0 ? 'Workspace' : 'Nutrition'}</span>
            )}
            <NavLink to={path} onClick={close} title={label} aria-label={label}>
              <Icon aria-hidden size={20} />
              <span>{label}</span>
            </NavLink>
          </React.Fragment>
        ))}
      </nav>
      <div className="nav-foot">
        {toggle && (
          <button
            className="collapse"
            onClick={toggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <LuPanelLeftOpen size={20} /> : <LuPanelLeftClose size={20} />}
            <span>Collapse sidebar</span>
          </button>
        )}
        <NavLink
          to="/profile"
          onClick={close}
          aria-label={collapsed ? 'My profile' : undefined}
          title="My profile"
          className="identity"
        >
          <span className="avatar" aria-hidden>
            {username.slice(0, 1).toUpperCase()}
          </span>
          <span>
            <strong>{username}</strong>
            <small>My profile</small>
          </span>
          <LuArrowUpRight />
        </NavLink>
      </div>
    </>
  );
}

export default function AppShell() {
  const location = useLocation();
  const type = useNavigationType();
  const main = useRef(null);
  const dispatch = useDispatch();
  const notify = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [confirmSignOut, setConfirmSignOut] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const desktop = useMediaQuery('(min-width: 980px)');
  const reduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const title = routes.find(([path]) => path === location.pathname)?.[1] || 'My profile';
  useEffect(() => {
    document.title = title + ' · GymFuel';
    setOpen(false);
    setConfirmSignOut(false);
    if (type !== 'POP' && !location.hash) {
      main.current.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [title, type, location.hash]);
  useEffect(() => {
    if (desktop) setOpen(false);
  }, [desktop]);
  return (
    <ThemeProvider theme={theme}>
      <div className={'workspace' + (collapsed ? ' compact' : '')}>
        <a className="skip" href="#workspace-main">
          Skip to content
        </a>
        <aside className="rail">
          <Navigation collapsed={collapsed} toggle={() => setCollapsed((c) => !c)} />
        </aside>
        <Drawer
          open={open && !desktop}
          onClose={() => setOpen(false)}
          transitionDuration={reduce ? 0 : 250}
          PaperProps={{ className: 'rail drawer-rail' }}
        >
          <Navigation close={() => setOpen(false)} />
        </Drawer>
        <div className="desk">
          <header className="topbar">
            <button
              className="icon-btn burger"
              aria-label="Open navigation"
              aria-expanded={open}
              onClick={() => setOpen(true)}
            >
              <LuMenu size={24} />
            </button>
            <div className="crumb">
              <span>
                Workspace <LuChevronRight />
              </span>
              <strong>{title}</strong>
            </div>
            <button className="exit" aria-haspopup="dialog" onClick={() => setConfirmSignOut(true)}>
              <LuLogOut size={17} aria-hidden />
              Sign out
            </button>
          </header>
          <Dialog
            open={confirmSignOut}
            onClose={() => setConfirmSignOut(false)}
            aria-labelledby="signout-title"
            aria-describedby="signout-description"
            transitionDuration={reduce ? 0 : 180}
            maxWidth="xs"
            PaperProps={{ className: 'signout-dialog' }}
          >
            <span className="signout-icon" aria-hidden>
              <LuLogOut size={23} />
            </span>
            <h2 id="signout-title">Sign out of GymFuel?</h2>
            <p id="signout-description">You’ll need to sign in again to access your workspace.</p>
            <div className="signout-actions">
              <button className="btn outline" autoFocus onClick={() => setConfirmSignOut(false)}>
                Cancel
              </button>
              <button
                className="btn"
                onClick={() => {
                  dispatch(logout());
                  notify('Signed out successfully.');
                  navigate('/', { replace: true });
                }}
              >
                Sign out
              </button>
            </div>
          </Dialog>
          <main id="workspace-main" tabIndex={-1} ref={main}>
            <Suspense fallback={<Busy>Loading workspace…</Busy>}>
              <div key={location.pathname} className="route-view">
                <Outlet />
              </div>
            </Suspense>
          </main>
          <footer className="desk-footer">
            <span>GymFuel © {new Date().getFullYear()}</span>
            <span>Shared workspace</span>
          </footer>
        </div>
      </div>
    </ThemeProvider>
  );
}
