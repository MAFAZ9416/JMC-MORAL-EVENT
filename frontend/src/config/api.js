/**
 * Centralized frontend API configuration.
 * Never store private backend secrets or database credentials in Vite env vars.
 */

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim();

if (!rawBaseUrl && import.meta.env.PROD) {
  console.error(
    'Configuration error: VITE_API_BASE_URL is not set. API requests in production require VITE_API_BASE_URL.'
  );
}

export const API_BASE_URL = (
  rawBaseUrl || (import.meta.env.DEV ? 'http://127.0.0.1:8000' : '')
).replace(/\/$/, '');
