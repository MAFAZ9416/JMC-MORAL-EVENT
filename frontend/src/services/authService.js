/**
 * API service connecting the React frontend to the Django REST Framework backend.
 */

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');

const ACCESS_TOKEN_KEY = 'ry2027_access_token';
const REFRESH_TOKEN_KEY = 'ry2027_refresh_token';
const ADMIN_ACCESS_TOKEN_KEY = 'ry2027_admin_access_token';
const ADMIN_REFRESH_TOKEN_KEY = 'ry2027_admin_refresh_token';

export function getAccessToken() {
  return window.localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function clearAuthTokens() {
  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function getAdminAccessToken() {
  return window.localStorage.getItem(ADMIN_ACCESS_TOKEN_KEY);
}

export function clearAdminAuth() {
  window.localStorage.removeItem(ADMIN_ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(ADMIN_REFRESH_TOKEN_KEY);
  window.sessionStorage.removeItem('ry2027_admin_profile');
}

function authHeaders() {
  const token = getAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function adminAuthHeaders() {
  const token = getAdminAccessToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function adminRequest(path, options = {}) {
  const token = getAdminAccessToken();
  if (!token) {
    const err = new Error('Admin authentication is required.');
    err.status = 401;
    err.isAuthError = true;
    throw err;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.status === 401 || response.status === 403) {
    const data = await response.json().catch(() => ({}));
    clearAdminAuth();
    const err = new Error(data.detail || 'Admin session expired or unauthorized.');
    err.status = response.status;
    err.isAuthError = true;
    throw err;
  }

  return response;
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

/* ==========================================================================
   ADMIN AUTHENTICATION & MANAGEMENT APIs
   ========================================================================== */

export async function loginAdmin(credentials) {
  if (!credentials.email.trim() || !credentials.password) {
    return {
      ok: false,
      message: 'Please enter both your admin email and password.',
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: credentials.email.trim(),
        password: credentials.password,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      clearAdminAuth();
      return {
        ok: false,
        status: response.status,
        message: data.detail || 'Invalid admin credentials.',
      };
    }

    clearAuthTokens();
    window.localStorage.setItem(ADMIN_ACCESS_TOKEN_KEY, data.access);
    window.localStorage.setItem(ADMIN_REFRESH_TOKEN_KEY, data.refresh);

    return {
      ok: true,
      data,
      message: 'Admin login successful.',
    };
  } catch {
    return {
      ok: false,
      message: 'Unable to reach the server. Please ensure the backend is running.',
    };
  }
}

export async function verifyAdminSession() {
  const token = getAdminAccessToken();
  if (!token) {
    return { authenticated: false, admin: null };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/me/`, {
      method: 'GET',
      headers: {
        ...adminAuthHeaders(),
      },
    });

    if (!response.ok) {
      clearAdminAuth();
      return { authenticated: false, admin: null };
    }

    const admin = await response.json();
    return { authenticated: true, admin };
  } catch {
    clearAdminAuth();
    return { authenticated: false, admin: null };
  }
}

export async function logoutAdmin() {
  const refresh = window.localStorage.getItem(ADMIN_REFRESH_TOKEN_KEY);
  try {
    if (getAdminAccessToken()) {
      await fetch(`${API_BASE_URL}/api/admin/logout/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...adminAuthHeaders(),
        },
        body: JSON.stringify(refresh ? { refresh } : {}),
      });
    }
  } catch {
    // Always clear local credentials even if network call fails.
  } finally {
    clearAdminAuth();
  }
}

export async function fetchAdminDashboard() {
  const response = await adminRequest('/api/admin/dashboard/', { method: 'GET' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Unable to load dashboard data.');
  }
  return data;
}

export async function fetchAdminUsers() {
  const response = await adminRequest('/api/admin/users/', { method: 'GET' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Unable to load users.');
  }
  return data.users || [];
}

export async function createParticipantByAdmin({ fullName, email, password, confirmPassword }) {
  const response = await adminRequest('/api/admin/users/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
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

export async function updateAdminUser(userId, payload) {
  const response = await adminRequest(`/api/admin/users/${userId}/`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || 'Unable to update user.');
    error.status = response.status;
    error.fieldErrors = data.errors || {};
    throw error;
  }
  return data;
}

export async function deleteAdminUser(userId) {
  const response = await adminRequest(`/api/admin/users/${userId}/`, {
    method: 'DELETE',
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || 'Unable to delete user.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function generateAdminCertificate(fullName) {
  const response = await adminRequest('/api/admin/certificates/generate/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ full_name: fullName }),
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.detail || 'Unable to generate certificate.');
  }

  const blob = await response.blob();
  const safeSlug = fullName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `REALIZE-YOURSELF-2027-${safeSlug || 'certificate'}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

export async function fetchAdminSettings() {
  const response = await adminRequest('/api/admin/settings/', { method: 'GET' });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.detail || 'Unable to load settings.');
  }
  return data;
}

export async function updateAdminSettings(payload) {
  const response = await adminRequest('/api/admin/settings/', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || 'Unable to update settings.');
    error.status = response.status;
    error.fieldErrors = data.errors || {};
    throw error;
  }
  return data;
}
