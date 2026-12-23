/**
 * API client strictly matching the existing backend endpoints (no backend changes).
 * All requests go through Vite's dev proxy (/api -> http://localhost:3000) so:
 *   1. No CORS middleware is required on the backend.
 *   2. The `token` cookie set by /api/auth/login and /api/auth/register is sent
 *      automatically on same-origin requests (needed for POST /api/music/albums,
 *      which only reads req.cookies.token).
 */

const TOKEN_STORAGE_KEY = 'soundify_token';

function getStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

async function parseResponse(response) {
  let data = null;
  const text = await response.text();
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }

  if (!response.ok) {
    const error = new Error(
      (data && data.message) || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

/**
 * POST /api/auth/register
 * Body: { username, email, password, role: "user" | "artist" }
 * Response 201: { message, token, user: { id, username, email, role } }
 */
export async function registerUser({ username, email, password, role = 'user' }) {
  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, email, password, role }),
  });
  return parseResponse(res);
}

/**
 * POST /api/auth/login
 * Body: { username, email, password }
 * Response 200: { message, token, user: { id, username, email, role } }
 */
export async function loginUser({ identifier, password }) {
  const trimmed = identifier.trim();
  const isEmail = trimmed.includes('@');
  const payload = isEmail
    ? { email: trimmed.toLowerCase(), username: trimmed, password }
    : { username: trimmed, email: trimmed.toLowerCase(), password };

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });
  return parseResponse(res);
}

/**
 * POST /api/music/upload (artist only, max 5MB, field name: "music")
 * Auth: cookie `token` OR Authorization: Bearer <token>
 * Response 201: { message, music: { id, uri, title, artist } }
 */
export async function uploadMusic({ title, file, token }) {
  const formData = new FormData();
  formData.append('title', title.trim());
  formData.append('music', file);

  const authToken = token || getStoredToken();
  const headers = {};
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch('/api/music/upload', {
    method: 'POST',
    credentials: 'include',
    headers,
    body: formData,
  });
  return parseResponse(res);
}

/**
 * POST /api/music/albums (artist only)
 * Auth: cookie `token` ONLY (proxied same-origin via Vite)
 * Body: { title, musics: [musicId, ...] }
 * Response 201: { message, album: { id, title, artist, musics } }
 */
export async function createAlbum({ title, musics = [] }) {
  const res = await fetch('/api/music/albums', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ title: title.trim(), musics }),
  });
  return parseResponse(res);
}

/**
 * Lightweight backend reachability probe (does not modify backend state).
 * Uses a non-existent route so any HTTP response (even 404) confirms Express is up.
 */
export async function checkBackendHealth() {
  try {
    await fetch('/api', { method: 'GET' });
    return true;
  } catch {
    return false;
  }
}
