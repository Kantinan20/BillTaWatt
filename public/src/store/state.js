/**
 * state.js — Shared application state & persistence helpers
 * Acts as a single source of truth across index.html and dashboard.html.
 */

const STORAGE_KEY = 'wattwise.appliances.v1';

/** Electricity rate per kWh (baht), including Ft and VAT estimate */
export const RATE = 5.17;

/** Monthly target kWh budget used for meter percentage */
export const MONTHLY_TARGET_KWH = 525;

const DEFAULT_APPLIANCES = [
  { name: 'เครื่องปรับอากาศ', watts: 1200, hours: 8,    color: '#0c5848' },
  { name: 'ตู้เย็น',           watts: 180,  hours: 24,   color: '#ff8c42', factor: 0.45 },
  { name: 'เครื่องทำน้ำอุ่น', watts: 3500, hours: 0.35, color: '#f3b5d7' },
  { name: 'เครื่องซักผ้า',    watts: 500,  hours: 0.7,  color: '#9ad0e9' },
  { name: 'อุปกรณ์อื่น ๆ',   watts: 260,  hours: 5,    color: '#d8ded8' },
];

function loadAppliances() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_APPLIANCES);
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== DEFAULT_APPLIANCES.length) {
      return structuredClone(DEFAULT_APPLIANCES);
    }
    return DEFAULT_APPLIANCES.map((def, i) => ({
      ...def,
      watts: Number.isFinite(Number(parsed[i]?.watts)) ? Math.max(0, Number(parsed[i].watts)) : def.watts,
      hours: Number.isFinite(Number(parsed[i]?.hours)) ? Math.max(0, Number(parsed[i].hours)) : def.hours,
    }));
  } catch {
    return structuredClone(DEFAULT_APPLIANCES);
  }
}

export const appliances = loadAppliances();

/** Persist current appliance configuration to localStorage. */
export function saveAppliances() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appliances));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

/**
 * Calculate monthly kWh consumption for one appliance.
 * Formula: watts × hours/day × 30 days × duty-cycle ÷ 1000
 * @param {{ watts: number, hours: number, factor?: number }} a
 * @returns {number} kWh per month
 */
export const calcKwh = (a) => a.watts * a.hours * 30 * (a.factor ?? 1) / 1000;

/**
 * Compute aggregate monthly metrics from the current appliances list.
 */
export function calcTotals() {
  const items = appliances.map((a) => ({ ...a, kwh: calcKwh(a) }));
  const totalKwh = items.reduce((sum, a) => sum + a.kwh, 0);
  const totalCost = totalKwh * RATE;
  const dailyKwh = totalKwh / 30;
  const dailyCost = totalCost / 30;
  const usagePct = Math.min(96, Math.round((totalKwh / MONTHLY_TARGET_KWH) * 100));
  return { items, totalKwh, totalCost, dailyKwh, dailyCost, usagePct };
}
