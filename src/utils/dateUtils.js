export const toDate = (value) => {
  if (!value) return null;

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value.toDate === 'function') {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value === 'string') {
    const dateOnlyMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (dateOnlyMatch) {
      const [, year, month, day] = dateOnlyMatch;
      return new Date(Number(year), Number(month) - 1, Number(day), 0, 0, 0, 0);
    }

    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  if (typeof value.seconds === 'number') {
    const date = new Date(value.seconds * 1000);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  return null;
};

const getTimeParts = (timeValue = '00:00') => {
  if (!timeValue || !timeValue.includes(':')) return { hours: 0, minutes: 0 };

  const [rawHours, rawMinutes] = timeValue.split(':').map(Number);
  return {
    hours: Number.isFinite(rawHours) ? rawHours : 0,
    minutes: Number.isFinite(rawMinutes) ? rawMinutes : 0
  };
};

export const isSameMonthDay = (dateValue, now = new Date()) => {
  const savedDate = toDate(dateValue);
  if (!savedDate) return false;

  return savedDate.getMonth() === now.getMonth() && savedDate.getDate() === now.getDate();
};

export const getNextAnnualDate = (dateValue, timeValue = '00:00', now = new Date()) => {
  const savedDate = toDate(dateValue);
  if (!savedDate) return null;

  const { hours, minutes } = getTimeParts(timeValue);
  let nextDate = new Date(now.getFullYear(), savedDate.getMonth(), savedDate.getDate(), hours, minutes, 0, 0);

  if (nextDate.getTime() <= now.getTime() && !isSameMonthDay(savedDate, now)) {
    nextDate = new Date(now.getFullYear() + 1, savedDate.getMonth(), savedDate.getDate(), hours, minutes, 0, 0);
  }

  return nextDate;
};

export const getNextOccasionDate = getNextAnnualDate;

export const getCountdownParts = (targetDate, now = new Date()) => {
  if (!targetDate) return null;

  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, diff };
  }

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    diff
  };
};