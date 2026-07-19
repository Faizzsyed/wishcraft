import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getCountdownParts, isSameMonthDay, toDate } from '../../utils/dateUtils';
import './ReceiverBirthdayCountdown.css';

const ReceiverBirthdayCountdown = ({ birthdayDate, birthdayTime = '00:00', themeConfig }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!birthdayDate) return null;

  const birthdayTarget = toDate(birthdayDate);
  if (!birthdayTarget) return null;

  if (birthdayTime && birthdayTime.includes(':')) {
    const [hours, minutes] = birthdayTime.split(':').map(Number);
    birthdayTarget.setHours(Number.isFinite(hours) ? hours : 0, Number.isFinite(minutes) ? minutes : 0, 0, 0);
  }

  const isToday = isSameMonthDay(birthdayDate, now);
  const timeLeft = getCountdownParts(birthdayTarget, now);

  if (!timeLeft || (timeLeft.diff <= 0 && !isToday)) return null;

  return (
    <motion.section
      className="receiver-birthday-countdown glass-panel"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      aria-labelledby="receiver-birthday-countdown-title"
    >
      <h2 id="receiver-birthday-countdown-title" style={{ color: themeConfig?.color }}>
        Countdown to the special day
      </h2>
      {isToday ? (
        <p className="receiver-birthday-today">Today is the special day!</p>
      ) : (
        <div className="receiver-birthday-timer" aria-label="Birthday countdown">
          {[
            ['Days', timeLeft.days],
            ['Hours', timeLeft.hours],
            ['Minutes', timeLeft.minutes],
            ['Seconds', timeLeft.seconds]
          ].map(([label, value]) => (
            <div className="receiver-birthday-time-block" key={label}>
              <span>{String(value).padStart(2, '0')}</span>
              <label>{label}</label>
            </div>
          ))}
        </div>
      )}
    </motion.section>
  );
};

export default ReceiverBirthdayCountdown;