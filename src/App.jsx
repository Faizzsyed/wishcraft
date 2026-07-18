import React, { useCallback, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import Home from './pages/Home/Home';
import Creator from './pages/Creator/Creator';

import Receiver from './pages/Receiver/Receiver';
import LegalPlaceholder from './pages/Legal/LegalPlaceholder';
import AdminLogin from './pages/Admin/AdminLogin';
import AdminDashboard from './pages/Admin/AdminDashboard';
import ProtectedAdminRoute from './components/Admin/ProtectedAdminRoute';
import AmbientAudioProvider from './components/AmbientAudio/AmbientAudioProvider';
import SplashScreen from './components/SplashScreen/SplashScreen';
import ThemeToggle from './components/ThemeToggle/ThemeToggle';
import { firebaseConfigError } from './services/firebase';

const RouteThemeToggle = ({ hidden }) => {
  const location = useLocation();

  if (hidden || location.pathname === '/') return null;

  return <ThemeToggle className="global-theme-toggle" />;
};

const ConfigurationError = ({ message }) => (
  <div className="app-container" style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '24px', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}>
    <section className="glass-panel" style={{ maxWidth: '680px', padding: '32px', border: '1px solid var(--border-color)', boxShadow: 'var(--shadow)' }} aria-labelledby="configuration-error-title">
      <p className="section-eyebrow">WishCraft Configuration</p>
      <h1 id="configuration-error-title" style={{ marginBottom: '12px' }}>Environment setup required</h1>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{message}</p>
      <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>Add the required variables in Netlify environment settings or your local .env file, then rebuild the app.</p>
    </section>
  </div>
);

const SPLASH_SESSION_KEY = 'wishcraftSplashShown';

const shouldShowSplash = () => {
  try {
    return sessionStorage.getItem(SPLASH_SESSION_KEY) !== 'true';
  } catch {
    return false;
  }
};

function App() {
  const [showSplash, setShowSplash] = useState(shouldShowSplash);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  if (firebaseConfigError) {
    return <ConfigurationError message={firebaseConfigError} />;
  }

  return (
    <Router>
      <AmbientAudioProvider isSplashActive={showSplash}>
        <AnimatePresence>
          {showSplash && <SplashScreen key="wishcraft-splash" onComplete={handleSplashComplete} />}
        </AnimatePresence>
        <RouteThemeToggle hidden={showSplash} />
        <div
          className={`app-container ${showSplash ? 'app-container--splashing' : ''}`}
          style={{ position: 'relative', zIndex: 1 }}
          aria-hidden={showSplash}
        >
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<Creator />} />
            <Route path="/view/:id" element={<Receiver />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<ProtectedAdminRoute><AdminDashboard /></ProtectedAdminRoute>} />
            <Route path="/privacy" element={<LegalPlaceholder title="Privacy" />} />
            <Route path="/terms" element={<LegalPlaceholder title="Terms" />} />
          </Routes>
        </div>
      </AmbientAudioProvider>
    </Router>
  );
}

export default App;