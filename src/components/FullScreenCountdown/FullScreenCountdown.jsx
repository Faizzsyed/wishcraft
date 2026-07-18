import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { getCountdownParts, toDate } from '../../utils/dateUtils';
import './FullScreenCountdown.css';

const FullScreenCountdown = ({ targetDate, heading = 'Opening soon...', onComplete }) => {
  const [timeLeft, setTimeLeft] = useState(null);

  useEffect(() => {
    const unlockDate = toDate(targetDate);
    if (!unlockDate) {
      onComplete();
      return;
    }

    const checkDate = () => {
      const parts = getCountdownParts(unlockDate);
      if (!parts || parts.diff <= 0) {
        setTimeLeft(null);
        return true;
      }

      setTimeLeft({ d: parts.days, h: parts.hours, m: parts.minutes, s: parts.seconds });
      return false;
    };

    if (checkDate()) {
      onComplete();
      return;
    }

    const interval = setInterval(() => {
      if (checkDate()) {
        clearInterval(interval);
        onComplete();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate, onComplete]);

  if (!timeLeft) return null;

  return (
    <motion.div 
      className="fs-countdown-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 1.5, ease: "easeInOut" } }}
    >
      <motion.div 
        className="fs-countdown-card glass-panel"
        initial={{ scale: 0.9, y: 20, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
      >
        <h3>{heading}</h3>
        <div className="fs-countdown-timer">
          <div className="fs-time-block">
            <motion.span key={timeLeft.d} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {String(timeLeft.d).padStart(2, '0')}
            </motion.span>
            <label>Days</label>
          </div>
          <div className="fs-time-block">
            <motion.span key={timeLeft.h} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {String(timeLeft.h).padStart(2, '0')}
            </motion.span>
            <label>Hours</label>
          </div>
          <div className="fs-time-block">
            <motion.span key={timeLeft.m} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {String(timeLeft.m).padStart(2, '0')}
            </motion.span>
            <label>Minutes</label>
          </div>
          <div className="fs-time-block">
            <motion.span key={timeLeft.s} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              {String(timeLeft.s).padStart(2, '0')}
            </motion.span>
            <label>Seconds</label>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default FullScreenCountdown;