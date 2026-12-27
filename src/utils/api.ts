// Talks to the friendsHub server. The token is kept in localStorage and sent in the Authorization header,
// so the same code works in the browser and inside the Android app.

// Empty in the browser (same server). Set VITE_API_BASE for the Android app, e.g. https://your-app.onrender.com
const API_BASE: string = (import.meta as any).env?.VITE_API_BASE ?? '';
const TOKEN_KEY = 'friendshub_token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);

export const setToken = (token: string | null): void => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export const errorMessage = (err: unknown): string =>
  err instanceof Error && err.message ? err.message : 'Something went wrong. Please try again.';

export async function api<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the friendsHub server. Check your internet connection.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data?.error || `Request failed (${res.status}).`);
  return data as T;
}

// Photos load inside <img> tags, which cannot send the login header, so the token goes in the link
export const photoUrl = (id: string): string =>
  `${API_BASE}/api/photos/${id}?t=${encodeURIComponent(getToken() ?? '')}`;
