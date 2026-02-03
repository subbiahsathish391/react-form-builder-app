const API_BASE = '/api';

export function getAuthToken() {
  return localStorage.getItem('authToken');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
}

export async function apiFetch(path, options = {}) {
  const token = getAuthToken();
  const locale = localStorage.getItem('locale');
  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (locale) {
    headers['X-Locale'] = locale;
  }

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const text = await response.text();
    let errorMessage = `Request failed (${response.status})`;
    try {
      const json = JSON.parse(text);
      if (json.errors && typeof json.errors === 'object') {
        const firstKey = Object.keys(json.errors)[0];
        if (firstKey && Array.isArray(json.errors[firstKey])) {
          errorMessage = json.errors[firstKey][0];
        }
      }
      errorMessage = json.message || errorMessage;
    } catch {
      if (text) errorMessage = text;
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) return null;
  return response.json();
}
