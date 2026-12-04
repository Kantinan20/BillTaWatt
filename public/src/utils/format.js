/**
 * format.js — Number, currency, and date formatters
 */

export const thaiMonths = ['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
export const thaiDays   = ['อา.','จ.','อ.','พ.','พฤ.','ศ.','ส.'];

/** Format number as Thai Baht: ฿ 1,234 */
export const money = (n) => `฿ ${Math.round(n).toLocaleString('th-TH')}`;

/** Format kWh value: 356 kWh */
export const kwhFmt = (n) => `${Math.round(n).toLocaleString('th-TH')} kWh`;

/** Format a Date to Thai short date string */
export function thaiDate(date) {
  return `${date.getDate()} ${thaiMonths[date.getMonth()]} ${date.getFullYear() + 543}`;
}
