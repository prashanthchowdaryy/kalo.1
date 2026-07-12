/**
 * All dates in KALO are stored and compared as plain "YYYY-MM-DD" strings.
 * This avoids timezone drift entirely (no Date object round-tripping through
 * UTC), which is the same convention the frontend already uses (toISODate()).
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidISODate(value) {
  if (typeof value !== "string" || !ISO_DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

function isValidTime(value) {
  if (value === undefined || value === null || value === "") return true;
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function toISODate(d) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function todayISO() {
  return toISODate(new Date());
}

function addDaysISO(iso, n) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() + n);
  return toISODate(dt);
}

function startOfWeekISO(iso) {
  // Week = the 7 days ending on `iso` (inclusive), matching the frontend's
  // "last 7 days" window used in WeeklyAnalytics.
  return addDaysISO(iso, -6);
}

function startOfMonthISO(iso) {
  const [y, m] = iso.split("-").map(Number);
  return `${y}-${pad(m)}-01`;
}

function daysInMonthISO(iso) {
  const [y, m] = iso.split("-").map(Number);
  return new Date(y, m, 0).getDate();
}

function nowISOTimestamp() {
  return new Date().toISOString();
}

module.exports = {
  isValidISODate,
  isValidTime,
  toISODate,
  todayISO,
  addDaysISO,
  startOfWeekISO,
  startOfMonthISO,
  daysInMonthISO,
  nowISOTimestamp,
};
