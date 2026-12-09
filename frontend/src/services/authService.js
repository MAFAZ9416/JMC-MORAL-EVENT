/**
 * Participant API service connecting the React frontend to the Django REST Framework backend.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const ACCESS_TOKEN_KEY = 'ry2027_access_token';
const REFRESH_TOKEN_KEY = 'ry2027_refresh_token';

export function getAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAuthTokens() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function authHeaders() {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function loginParticipant(credentials) {
  if (!credentials.email.trim() || !credentials.password) {
    return {
      ok: false,
      message: 'Please enter both your registered email and password.',
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      return {
        ok: false,
        message: data.detail || 'Invalid email or password.',
      };
    }

    window.localStorage.setItem(ACCESS_TOKEN_KEY, data.access);
    window.localStorage.setItem(REFRESH_TOKEN_KEY, data.refresh);

    return {
      ok: true,
      data,
      message: 'Login successful.',
    };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Please ensure the backend is running.',
    };
  }
}

export async function fetchParticipantHome() {
  const response = await fetch(`${API_BASE_URL}/api/home/`, {
    method: 'GET',
    headers: {
      ...authHeaders(),
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) {
      clearAuthTokens();
    }
    throw new Error(data.detail || 'Authentication required.');
  }
  return data;
}

export async function generateParticipantCertificate(fullName) {
  const response = await fetch(`${API_BASE_URL}/api/certificate/generate/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify({ full_name: fullName }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Unable to generate certificate.');
  }
  return data;
}

export async function downloadParticipantCertificate() {
  const response = await fetch(`${API_BASE_URL}/api/certificate/download/`, {
    method: 'GET',
    headers: {
      ...authHeaders(),
    },
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || 'Unable to download certificate.');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'REALIZE-YOURSELF-2027-Certificate.pdf';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function logoutParticipant() {
  const refresh = window.localStorage.getItem(REFRESH_TOKEN_KEY);
  try {
    if (getAccessToken()) {
      await fetch(`${API_BASE_URL}/api/logout/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(refresh ? { refresh } : {}),
      });
    }
  } finally {
    clearAuthTokens();
  }
}

export async function createParticipantByAdmin({ fullName, email, password, confirmPassword }) {
  const response = await fetch(`${API_BASE_URL}/api/admin/users/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...authHeaders(),
    },
    body: JSON.stringify({
      full_name: fullName.trim(),
      email: email.trim(),
      password,
      confirm_password: confirmPassword,
    }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || 'Unable to create participant account.');
    error.status = response.status;
    error.fieldErrors = data.errors || {};
    throw error;
  }
  return data;
}
