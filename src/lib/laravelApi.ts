const TOKEN_STORAGE_KEY = 'ecomets_laravel_sanctum_token';

export function isLaravelAuthEnabled(): boolean {
  return import.meta.env.VITE_USE_LARAVEL_AUTH === 'true';
}

export function getApiBaseUrl(): string {
  return (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
}

export function getStoredLaravelToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredLaravelToken(token: string): void {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredLaravelToken(): void {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export class LaravelApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
    this.name = 'LaravelApiError';
  }
}

export function formatLaravelError(err: unknown): string {
  if (err instanceof LaravelApiError) {
    const b = err.body;
    if (typeof b === 'object' && b !== null && 'errors' in b) {
      const errors = (b as { errors: Record<string, string[]> }).errors;
      const first = Object.values(errors)[0]?.[0];
      if (first) {
        return first;
      }
    }
    if (typeof b === 'object' && b !== null && 'message' in b) {
      const msg = (b as { message: string }).message;
      if (msg) {
        return msg;
      }
    }
    return err.message;
  }
  return err instanceof Error ? err.message : 'Request failed';
}

/**
 * Low-level JSON request to the Laravel API. Paths are relative to origin, e.g. `/api/v1/auth/login`.
 * Sends Accept: application/json and Bearer token when stored (unless Authorization already set).
 */
export async function laravelApiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const base = getApiBaseUrl();
  if (!base) {
    throw new LaravelApiError('VITE_API_URL is not set', 0, null);
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  const headers = new Headers(init.headers);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  const token = getStoredLaravelToken();
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (init.body !== undefined && init.body !== null && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  return fetch(url, { ...init, headers });
}

export function isLaravelApiConfigured(): boolean {
  return Boolean(import.meta.env.VITE_API_URL);
}

export async function laravelApiJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await laravelApiFetch(path, init);
  const text = await res.text();
  let body: unknown = null;
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = { raw: text };
  }
  if (!res.ok) {
    const msg =
      typeof body === 'object' && body !== null && 'message' in body
        ? String((body as { message: string }).message)
        : res.statusText;
    throw new LaravelApiError(msg || res.statusText, res.status, body);
  }
  return body as T;
}
