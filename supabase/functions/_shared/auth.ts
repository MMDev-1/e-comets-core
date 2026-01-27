// Shared authentication and authorization utilities for Edge Functions
import { createClient, SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface AuthContext {
  userId: string | null;
  storeId: string | null;
  isAdmin: boolean;
  plan: string | null;
}

export async function getAuthContext(req: Request): Promise<{ supabase: SupabaseClient; context: AuthContext }> {
  const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
  const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return {
      supabase,
      context: { userId: null, storeId: null, isAdmin: false, plan: null }
    };
  }

  const token = authHeader.replace('Bearer ', '');
  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return {
      supabase,
      context: { userId: null, storeId: null, isAdmin: false, plan: null }
    };
  }

  // Check if user is admin
  const { data: roleData } = await supabase
    .from('user_roles')
    .select('role')
    .eq('user_id', user.id)
    .eq('role', 'admin')
    .single();

  const isAdmin = !!roleData;

  // Get user's store and plan
  let storeId: string | null = null;
  let plan: string | null = null;

  const { data: storeData } = await supabase
    .from('stores')
    .select('id, subscription_plan')
    .eq('owner_id', user.id)
    .single();

  if (storeData) {
    storeId = storeData.id;
    plan = storeData.subscription_plan;
  }

  return {
    supabase,
    context: {
      userId: user.id,
      storeId,
      isAdmin,
      plan
    }
  };
}

export function requireAuth(context: AuthContext): void {
  if (!context.userId) {
    throw new AuthError('Authentication required', 401);
  }
}

export function requireAdmin(context: AuthContext): void {
  requireAuth(context);
  if (!context.isAdmin) {
    throw new AuthError('Admin access required', 403);
  }
}

export function requireStoreAccess(context: AuthContext, storeId?: string): void {
  requireAuth(context);
  if (!context.isAdmin && context.storeId !== storeId) {
    throw new AuthError('Store access denied', 403);
  }
}

export function requirePlan(context: AuthContext, minPlan: string): void {
  requireAuth(context);
  
  const planHierarchy = ['starter', 'grow', 'business', 'enterprise'];
  const userPlanIndex = planHierarchy.indexOf(context.plan || 'starter');
  const requiredPlanIndex = planHierarchy.indexOf(minPlan);

  if (userPlanIndex < requiredPlanIndex) {
    throw new AuthError(`This feature requires the ${minPlan} plan or higher`, 403);
  }
}

export class AuthError extends Error {
  status: number;

  constructor(message: string, status: number = 401) {
    super(message);
    this.name = 'AuthError';
    this.status = status;
  }
}

export function handleAuthError(error: unknown, corsHeaders: Record<string, string>): Response {
  if (error instanceof AuthError) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: error.status,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
  throw error;
}
