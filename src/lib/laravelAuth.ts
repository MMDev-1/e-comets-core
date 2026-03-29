import type { LaravelAuthPayload, LaravelUser } from '@/lib/laravelTypes';
import {
  clearStoredLaravelToken,
  getStoredLaravelToken,
  LaravelApiError,
  laravelApiJson,
  setStoredLaravelToken,
} from '@/lib/laravelApi';

export async function laravelLogin(email: string, password: string): Promise<LaravelAuthPayload> {
  const data = await laravelApiJson<LaravelAuthPayload>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
  setStoredLaravelToken(data.token);
  return data;
}

export async function laravelRegister(input: {
  name: string;
  email: string;
  password: string;
}): Promise<LaravelAuthPayload> {
  const data = await laravelApiJson<LaravelAuthPayload>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      password: input.password,
      password_confirmation: input.password,
    }),
  });
  setStoredLaravelToken(data.token);
  return data;
}

export async function laravelFetchCurrentUser(): Promise<LaravelUser> {
  const res = await laravelApiJson<{ data: LaravelUser }>('/api/v1/auth/user');
  return res.data;
}

export async function laravelLogout(): Promise<void> {
  const token = getStoredLaravelToken();
  if (token) {
    try {
      await laravelApiJson('/api/v1/auth/logout', { method: 'POST' });
    } catch {
      /* ignore network / 401 */
    }
  }
  clearStoredLaravelToken();
}

function slugifyStoreName(name: string): string {
  const base = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'store';
}

export async function laravelCreateStore(input: { name: string; slug?: string }): Promise<{ id: string; slug: string }> {
  let slug = input.slug ?? slugifyStoreName(input.name);
  const tryCreate = async (s: string) => {
    const res = await laravelApiJson<{ data: { id: string; slug: string } }>('/api/v1/merchant/stores', {
      method: 'POST',
      body: JSON.stringify({
        name: input.name,
        slug: s,
      }),
    });
    return { id: res.data.id, slug: res.data.slug };
  };

  try {
    return await tryCreate(slug);
  } catch (e) {
    if (e instanceof LaravelApiError && e.status === 422) {
      const suffix = crypto.randomUUID().slice(0, 8);
      return tryCreate(`${slug}-${suffix}`);
    }
    throw e;
  }
}

export { formatLaravelError } from '@/lib/laravelApi';
