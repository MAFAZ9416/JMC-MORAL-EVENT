/**
 * Authentication service stub for future Django REST Framework (DRF) integration.
 * Currently frontend-only: no network requests are made.
 */

export const AUTH_CONFIG = {
  // Future DRF endpoint, e.g. `${import.meta.env.VITE_API_BASE_URL}/api/auth/login/`
  loginEndpoint: '/api/auth/login/',
};

/**
 * Placeholder login handler structured for future DRF integration.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ ok: boolean, message: string }>}
 */
export async function loginParticipant(credentials) {
  // Frontend-only stub: validate non-empty fields without calling any backend API.
  if (!credentials.email.trim() || !credentials.password) {
    return {
      ok: false,
      message: 'Please enter both your registered email and password.',
    };
  }

  return {
    ok: true,
    message: 'Login form ready. Backend authentication will be connected via Django REST Framework.',
  };
}
