import '../../config.js';

/**
 * api.js — HTTP client & API endpoint wrappers
 * All backend calls go through this module so the rest of the
 * app stays decoupled from fetch/URL details.
 */

/** Resolve the API base URL from runtime config (set by config.js). */
const getBaseUrl = () => window.WATTWISE_CONFIG?.apiBaseUrl ?? null;

/**
 * Upload a bill image/PDF and return OCR-extracted fields.
 *
 * @param {File} file - Image (JPG/PNG) or PDF bill
 * @returns {Promise<{ billing_period: string, usage_kwh: number, amount_baht: number, message: string }>}
 * @throws {Error} 'NO_API'          — apiBaseUrl not configured (demo mode)
 * @throws {Error} 'OCR_UNAVAILABLE' — backend returned non-OK response
 */
export async function uploadBillOCR(file) {
  const baseUrl = getBaseUrl();
  if (!baseUrl) throw new Error('NO_API');

  const body = new FormData();
  body.append('file', file);

  const res = await fetch(`${baseUrl}/bills/ocr`, { method: 'POST', body });
  if (!res.ok) throw new Error('OCR_UNAVAILABLE');

  return res.json();
}

/**
 * Health check — confirm backend is reachable.
 * @returns {Promise<boolean>}
 */
export async function checkHealth() {
  const baseUrl = getBaseUrl();
  if (!baseUrl) return false;
  try {
    const res = await fetch(`${baseUrl}/health`);
    return res.ok;
  } catch {
    return false;
  }
}
