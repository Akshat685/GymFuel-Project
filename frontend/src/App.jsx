import React, { lazy, Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { logout } from './redux/authSlice';
import { Busy, RouteMessage } from './components/ui';
import { ToastProvider, useToast } from './components/Toast';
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
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <RouteMessage failed /> : this.props.children;
  }
}
function ProtectedWorkspace() {
  const token = useSelector((state) => state.auth.token);
  const location = useLocation();
  return token && token === localStorage.getItem('token') ? (
    <AppShell />
  ) : (
    <Navigate to="/" state={{ from: location.pathname + location.search + location.hash }} replace />
  );
}
function SessionEvents() {
  const dispatch = useDispatch();
  const notify = useToast();
  useEffect(() => {
    const expire = () => {
      dispatch(logout());
      notify('Your session expired. Please sign in again.', 'info');
    };
    const sync = (event) => {
      if (event.key === 'token' || event.key === null) {
        if (event.newValue) window.location.reload();
        else {
          dispatch(logout());
          notify('You signed out in another tab.', 'info');
        }
      }
    };
    window.addEventListener('gymfuel:session-expired', expire);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('gymfuel:session-expired', expire);
      window.removeEventListener('storage', sync);
    };
  }, [dispatch, notify]);
  return null;
}
export default function App() {
  return (
    <ToastProvider>
      <SessionEvents />
      <BrowserRouter>
        <RouteBoundary>
          <Suspense
            fallback={
              <div className="route-message">
                <Busy />
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route element={<ProtectedWorkspace />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/customers" element={<Customers />} />
                <Route path="/nutrition" element={<Nutrition />} />
                <Route path="/diet" element={<Diet />} />
                <Route path="/dietcategory" element={<Categories />} />
                <Route path="/profile" element={<Profile />} />
              </Route>
              <Route path="*" element={<RouteMessage />} />
            </Routes>
          </Suspense>
        </RouteBoundary>
      </BrowserRouter>
    </ToastProvider>
  );
}
