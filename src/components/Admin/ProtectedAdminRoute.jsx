import React, { useEffect, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { checkAdminAuthorization, signOutAdmin, subscribeToAdminAuthState } from '../../services/adminService';
import '../../pages/Admin/Admin.css';

const AdminLoading = () => (
  <main className="admin-shell admin-shell--centered">
    <section className="admin-status-card glass-panel" aria-live="polite">
      <span className="admin-loader" aria-hidden="true" />
      <p className="admin-eyebrow">WishCraft Admin</p>
      <h1>Checking access</h1>
      <p>Please wait while your admin session is verified.</p>
    </section>
  </main>
);

const AccessDenied = ({ email }) => {
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOutAdmin();
      navigate('/admin/login', { replace: true });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <main className="admin-shell admin-shell--centered">
      <section className="admin-status-card glass-panel" aria-labelledby="access-denied-title">
        <p className="admin-eyebrow">WishCraft Admin</p>
        <h1 id="access-denied-title">Access denied</h1>
        <p>{email || 'This account'} is signed in, but it is not active in the WishCraft admins collection.</p>
        <div className="admin-status-actions">
          <button type="button" className="admin-btn admin-btn--primary" onClick={handleSignOut} disabled={isSigningOut}>
            {isSigningOut ? 'Signing out...' : 'Sign Out'}
          </button>
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </section>
    </main>
  );
};

const ProtectedAdminRoute = ({ children }) => {
  const location = useLocation();
  const [state, setState] = useState({ status: 'loading', user: null });

  useEffect(() => {
    let isMounted = true;

    const unsubscribe = subscribeToAdminAuthState(async (user) => {
      if (!isMounted) return;

      if (!user || user.isAnonymous) {
        setState({ status: 'unauthenticated', user: null });
        return;
      }

      setState({ status: 'loading', user });

      try {
        const authorization = await checkAdminAuthorization(user);
        if (!isMounted) return;

        setState({
          status: authorization.isAdmin ? 'authorized' : 'denied',
          user,
        });
      } catch (error) {
        if (!isMounted) return;
        console.error('Admin authorization check failed:', error);
        setState({ status: 'denied', user });
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  if (state.status === 'loading') return <AdminLoading />;

  if (state.status === 'unauthenticated') {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (state.status === 'denied') {
    return <AccessDenied email={state.user?.email} />;
  }

  return React.cloneElement(children, { adminUser: state.user });
};

export default ProtectedAdminRoute;
