import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Countdown.css';

// EDIT THIS TARGET DATE (Format: YYYY-MM-DDTHH:mm:ss)
const TARGET_DATE = "2026-12-31T00:00:00"; 

const AnimatedNumber = ({ value }) => {
  return (
    <div className="number-wrapper">
      <AnimatePresence mode="popLayout">
        <motion.span
          key={value}
          initial={{ y: 20, opacity: 0, rotateX: -90 }}
          animate={{ y: 0, opacity: 1, rotateX: 0 }}
          exit={{ y: -20, opacity: 0, rotateX: 90 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200, damping: 20 }}
          className="countdown-value"
        >
          {value < 10 ? `0${value}` : value}
        </motion.span>
      </AnimatePresence>
    </div>
  );
};

const Countdown = () => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(TARGET_DATE) - +new Date();
      let timeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 };

      if (difference > 0) {
        timeLeft = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        };
      }
      return timeLeft;
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section id="countdown" className="countdown-section">
      {/* Background Elements */}
      <div className="countdown-bg-elements">
        <div className="balloon balloon-1"></div>
        <div className="balloon balloon-2"></div>
        <div className="balloon balloon-3"></div>
        <div className="gradient-light left-light"></div>
        <div className="gradient-light right-light"></div>
      </div>

      <motion.div 
        className="countdown-container glass-panel"
        initial={{ opacity: 0, y: 50 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8 }}
      >
        <h2 className="countdown-title">The Celebration Begins In</h2>
        
        <div className="countdown-timer">
          <div className="time-block">
            <AnimatedNumber value={timeLeft.days} />
            <span className="time-label">Days</span>
          </div>
          <span className="time-separator">:</span>
          
          <div className="time-block">
            <AnimatedNumber value={timeLeft.hours} />
            <span className="time-label">Hours</span>
          </div>
          <span className="time-separator">:</span>
          
          <div className="time-block">
            <AnimatedNumber value={timeLeft.minutes} />
            <span className="time-label">Minutes</span>
          </div>
          <span className="time-separator">:</span>
          
          <div className="time-block">
            <AnimatedNumber value={timeLeft.seconds} />
            <span className="time-label">Seconds</span>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default Countdown;
