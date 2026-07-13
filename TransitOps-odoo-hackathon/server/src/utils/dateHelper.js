/**
 * utils/dateHelper.js
 * Date/time utility functions.
 */

/**
 * Add minutes to the current UTC date.
 * @param {number} minutes
 * @returns {Date}
 */
export const addMinutesToNow = (minutes) =>
  new Date(Date.now() + minutes * 60 * 1000);

/**
 * Add days to the current UTC date.
 * @param {number} days
 * @returns {Date}
 */
export const addDaysToNow = (days) =>
  new Date(Date.now() + days * 24 * 60 * 60 * 1000);

/**
 * Format a Date object to MySQL DATETIME string (UTC).
 * @param {Date} date
 * @returns {string} e.g. "2024-01-15 10:30:00"
 */
export const toMySQLDateTime = (date = new Date()) => {
  const d = new Date(date);
  return d.toISOString().replace('T', ' ').substring(0, 19);
};

/**
 * Check if a date is in the past.
 * @param {Date|string} date
 * @returns {boolean}
 */
export const isPast = (date) => new Date(date) < new Date();

/**
 * Check if a date is in the future.
 * @param {Date|string} date
 * @returns {boolean}
 */
export const isFuture = (date) => new Date(date) > new Date();

/**
 * Get the start of the current month as a MySQL date string.
 * @returns {string}
 */
export const startOfMonth = () => {
  const d = new Date();
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return toMySQLDateTime(d);
};

/**
 * Get the end of the current month as a MySQL date string.
 * @returns {string}
 */
export const endOfMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 1, 0);
  d.setHours(23, 59, 59, 999);
  return toMySQLDateTime(d);
};

/**
 * Calculate the number of days between two dates.
 * @param {Date|string} startDate
 * @param {Date|string} endDate
 * @returns {number}
 */
export const daysBetween = (startDate, endDate) => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = end - start;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

/**
 * Get the start of today (midnight UTC).
 * @returns {Date}
 */
export const startOfToday = () => {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
};

export default {
  addMinutesToNow,
  addDaysToNow,
  toMySQLDateTime,
  isPast,
  isFuture,
  startOfMonth,
  endOfMonth,
  daysBetween,
  startOfToday,
};
