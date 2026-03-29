import type { User } from '@supabase/supabase-js';
import type { LaravelUser } from '@/lib/laravelTypes';

/**
 * Minimal Supabase-shaped user so existing screens can keep using `user.id` / `user.email`
 * while `VITE_USE_LARAVEL_AUTH` is enabled. Roles from Laravel live under `user_metadata.laravel_roles`.
 */
export function adaptLaravelUserToSupabaseShape(u: LaravelUser): User {
  const fullName = u.profile?.full_name ?? u.name;

  return {
    id: u.id,
    email: u.email,
    app_metadata: {},
    user_metadata: {
      full_name: fullName,
      laravel_roles: u.roles,
    },
    aud: 'laravel',
    created_at: new Date().toISOString(),
  } as User;
}
