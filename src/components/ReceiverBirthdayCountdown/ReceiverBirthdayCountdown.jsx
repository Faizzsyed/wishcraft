import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getCountdownParts, getNextAnnualDate, isSameMonthDay, toDate } from '../../utils/dateUtils';
import './ReceiverBirthdayCountdown.css';

const ReceiverBirthdayCountdown = ({ birthdayDate, birthdayTime = '00:00', themeConfig }) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (!birthdayDate) return null;

  const savedDate = toDate(birthdayDate);
  if (!savedDate) return null;

  const exactTargetDate = new Date(savedDate.getTime());
  if (birthdayTime && birthdayTime.includes(':')) {
    const [hours, minutes] = birthdayTime.split(':').map(Number);
    exactTargetDate.setHours(Number.isFinite(hours) ? hours : 0, Number.isFinite(minutes) ? minutes : 0, 0, 0);
  }

  const isToday = isSameMonthDay(birthdayDate, now);
  const targetDate = exactTargetDate.getTime() > now.getTime() || isToday
    ? exactTargetDate
    : getNextAnnualDate(birthdayDate, birthdayTime, now);
  const timeLeft = getCountdownParts(targetDate, now);
  const countdownTitle = targetDate?.getFullYear() > now.getFullYear()
    ? 'Countdown to the next birthday'
    : 'Countdown to the special day';

  if (!targetDate || !timeLeft) return null;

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
        {countdownTitle}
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