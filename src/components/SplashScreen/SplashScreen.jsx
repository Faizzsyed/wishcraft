import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import './SplashScreen.css';

const SPLASH_SESSION_KEY = 'wishcraftSplashShown';

const SplashScreen = ({ onComplete }) => {
  const shouldReduceMotion = useReducedMotion();
  const durationMs = shouldReduceMotion ? 700 : 2350;

  useEffect(() => {
    let completeTimer;
    const previousBodyOverflow = document.body.style.overflow;
    const previousHtmlOverflow = document.documentElement.style.overflow;

    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    try {
      sessionStorage.setItem(SPLASH_SESSION_KEY, 'true');
    } catch {
      // Storage can be blocked in privacy modes; the app should still continue.
    }

    completeTimer = window.setTimeout(() => {
      try {
        onComplete();
      } catch {
        // Never allow splash completion errors to block the app.
      }
    }, durationMs);

    return () => {
      window.clearTimeout(completeTimer);
      document.body.style.overflow = previousBodyOverflow;
      document.documentElement.style.overflow = previousHtmlOverflow;
    };
  }, [durationMs, onComplete]);

  return (
    <motion.div
      className="app-splash"
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0.18 : 0.42, ease: 'easeOut' }}
      role="status"
      aria-live="polite"
      aria-label="WishCraft is loading"
    >
      <motion.div
        className="splash-background"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: shouldReduceMotion ? 0.12 : 0.5, ease: 'easeOut' }}
        aria-hidden="true"
      />

      <div className="splash-particles" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, index) => (
          <span key={index} className={`splash-particle splash-particle-${index + 1}`} />
        ))}
      </div>

      <div className="splash-orbit" aria-hidden="true" />

      <div className="splash-content">
        <motion.div
          className="splash-mark"
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.28, duration: shouldReduceMotion ? 0.16 : 0.48, ease: 'easeOut' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 80 80" focusable="false">
            <motion.path
              d="M40 8 L62 24 L54 58 L40 72 L26 58 L18 24 Z"
              pathLength="1"
              initial={{ pathLength: shouldReduceMotion ? 1 : 0, opacity: shouldReduceMotion ? 1 : 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.36, duration: shouldReduceMotion ? 0.01 : 0.72, ease: 'easeInOut' }}
            />
            <motion.path
              d="M28 27 C34 18 47 18 52 27 C58 39 45 51 40 58 C35 51 22 39 28 27 Z"
              pathLength="1"
              initial={{ pathLength: shouldReduceMotion ? 1 : 0, opacity: shouldReduceMotion ? 1 : 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.62, duration: shouldReduceMotion ? 0.01 : 0.6, ease: 'easeInOut' }}
            />
          </svg>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, scale: shouldReduceMotion ? 1 : 0.96, y: shouldReduceMotion ? 0 : 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ delay: shouldReduceMotion ? 0.05 : 0.72, duration: shouldReduceMotion ? 0.18 : 0.52, ease: 'easeOut' }}
        >
          WishCraft
        </motion.h1>

        <motion.p
          className="splash-tagline"
          initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: shouldReduceMotion ? 0.1 : 1.02, duration: shouldReduceMotion ? 0.18 : 0.5, ease: 'easeOut' }}
        >
          Create moments that stay forever.
        </motion.p>

        <motion.p
          className="splash-loading-text"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: shouldReduceMotion ? 0.12 : 1.22, duration: shouldReduceMotion ? 0.14 : 0.42 }}
        >
          Crafting your experience...
        </motion.p>

        <div className="splash-loading-line" aria-hidden="true">
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: shouldReduceMotion ? 0.08 : 0.74, duration: shouldReduceMotion ? 0.42 : 1.45, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </motion.div>
  );
};

export default SplashScreen;