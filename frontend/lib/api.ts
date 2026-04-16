const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000/api';

// ─── Token helpers ────────────────────────────────────────────────────────────

export function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('auth_token');
}

export function setAuthToken(token: string): void {
  localStorage.setItem('auth_token', token);
  // Mirror to cookie so Next.js middleware can read it for route protection
  document.cookie = `auth_token=${token}; path=/; SameSite=Lax`;
}

export function removeAuthToken(): void {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('auth_user');
  // Clear the cookie as well
  document.cookie = 'auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax';
}

// ─── Core fetch wrapper ───────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public status: number,
    public data: Record<string, unknown>,
    message?: string,
  ) {
    super(message ?? `API error ${status}`);
    this.name = 'ApiError';
  }
}

export async function apiClient<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAuthToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${endpoint}`, { ...options, headers });

  if (!res.ok) {
    let data: Record<string, unknown> = {};
    try { data = await res.json(); } catch { /* empty */ }
    throw new ApiError(res.status, data, (data.message as string) ?? `HTTP ${res.status}`);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}

// ─── Convenience helpers ──────────────────────────────────────────────────────

export const api = {
  get: <T = unknown>(url: string) =>
    apiClient<T>(url, { method: 'GET' }),

  post: <T = unknown>(url: string, body?: unknown) =>
    apiClient<T>(url, { method: 'POST', body: JSON.stringify(body) }),

  put: <T = unknown>(url: string, body?: unknown) =>
    apiClient<T>(url, { method: 'PUT', body: JSON.stringify(body) }),

  patch: <T = unknown>(url: string, body?: unknown) =>
    apiClient<T>(url, { method: 'PATCH', body: JSON.stringify(body) }),

  delete: <T = unknown>(url: string) =>
    apiClient<T>(url, { method: 'DELETE' }),

  /** Multipart form data (file uploads) */
  upload: <T = unknown>(url: string, formData: FormData) =>
    apiClient<T>(url, {
      method: 'POST',
      body: formData,
      headers: {} as HeadersInit, // strip Content-Type so browser sets boundary
    }),
};
