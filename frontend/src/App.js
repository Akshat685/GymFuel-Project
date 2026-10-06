import React, { lazy, Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { logout } from './redux/authSlice';
import Login from './Pages/Login';
const Signup = lazy(() => import('./Pages/Signup'));
const AppShell = lazy(() => import('./components/workspace/AppShell'));
const Dashboard = lazy(() => import('./Pages/Dashboard'));
const Customers = lazy(() => import('./components/CustomerManagement'));
const Nutrition = lazy(() => import('./Pages/Nutrition'));
const Diet = lazy(() => import('./Pages/Diet'));
const Categories = lazy(() => import('./Pages/DietCategory'));
const Profile = lazy(() => import('./Pages/Profile'));
class RouteBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <main className="route-message"><h1>Something interrupted this page.</h1><p>Your saved records are still on the server.</p><button onClick={() => window.location.reload()}>Reload page</button></main> : this.props.children; }
}
function ProtectedWorkspace() {
  const token = useSelector(state => state.auth.token);
  return token && localStorage.getItem('token') ? <AppShell /> : <Navigate to="/" replace />;
}
export default function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const expire = () => dispatch(logout());
    const sync = event => { if (event.key === 'token' && !event.newValue) expire(); };
    window.addEventListener('gymfuel:session-expired', expire);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener('gymfuel:session-expired', expire); window.removeEventListener('storage', sync); };
  }, [dispatch]);
  return <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><RouteBoundary><Suspense fallback={<div className="route-message" role="status">Opening GymFuel…</div>}><Routes>
    <Route path="/" element={<Login />} /><Route path="/signup" element={<Signup />} />
    <Route element={<ProtectedWorkspace />}><Route path="/dashboard" element={<Dashboard />} /><Route path="/customers" element={<Customers />} /><Route path="/nutrition" element={<Nutrition />} /><Route path="/diet" element={<Diet />} /><Route path="/dietcategory" element={<Categories />} /><Route path="/profile" element={<Profile />} /></Route>
    <Route path="*" element={<main className="route-message"><h1>Page not found</h1><Link to="/dashboard">Open your workspace</Link></main>} />
  </Routes></Suspense></RouteBoundary></BrowserRouter>;
}
