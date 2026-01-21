import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    // Validate JWT using signing keys (verify_jwt is disabled in config.toml)
    const token = authHeader.slice('Bearer '.length).trim();
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { data: claimsData, error: claimsError } = await supabaseAuth.auth.getClaims(token);
    if (claimsError || !claimsData?.claims?.sub) {
      console.error('getClaims error:', claimsError);
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = claimsData.claims.sub as string;

    // Create service client for admin operations
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check admin role
    const { data: adminRole } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle();

    if (!adminRole) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get all users from auth.users using admin API
    const { data: authUsers, error: listError } = await supabaseClient.auth.admin.listUsers({
      perPage: 1000,
    });

    if (listError) {
      console.error('Error listing users:', listError);
      return new Response(JSON.stringify({ error: 'Failed to list users' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get all profiles
    const { data: profiles } = await supabaseClient
      .from('profiles')
      .select('*');

    // Get all user roles
    const { data: userRoles } = await supabaseClient
      .from('user_roles')
      .select('*');

    // Get all stores
    const { data: stores } = await supabaseClient
      .from('stores')
      .select('id, name, slug, owner_id, is_active, subscription_plan, subscription_status, created_at');

    // Get products count per store
    const storeIds = stores?.map(s => s.id) || [];
    const { data: products } = await supabaseClient
      .from('products')
      .select('store_id')
      .in('store_id', storeIds.length > 0 ? storeIds : ['00000000-0000-0000-0000-000000000000']);

    // Get orders
    const { data: orders } = await supabaseClient
      .from('orders')
      .select('store_id, customer_id, total')
      .in('store_id', storeIds.length > 0 ? storeIds : ['00000000-0000-0000-0000-000000000000']);

    // Build enriched user data
    const users = authUsers.users.map(authUser => {
      const profile = profiles?.find(p => p.user_id === authUser.id);
      const roles = userRoles?.filter(r => r.user_id === authUser.id).map(r => r.role) || [];
      const userStores = stores?.filter(s => s.owner_id === authUser.id) || [];
      const userStoreIds = userStores.map(s => s.id);
      const userProducts = products?.filter(p => userStoreIds.includes(p.store_id)) || [];
      const userOrders = orders?.filter(o => userStoreIds.includes(o.store_id)) || [];
      const customerOrders = orders?.filter(o => o.customer_id === authUser.id) || [];
      const totalRevenue = userOrders.reduce((sum, o) => sum + Number(o.total || 0), 0);

      return {
        id: authUser.id,
        email: authUser.email || '',
        full_name: profile?.full_name || authUser.user_metadata?.full_name || null,
        phone: profile?.phone || authUser.phone || null,
        avatar_url: profile?.avatar_url || authUser.user_metadata?.avatar_url || null,
        created_at: authUser.created_at,
        last_sign_in_at: authUser.last_sign_in_at,
        email_confirmed_at: authUser.email_confirmed_at,
        roles,
        stores: userStores,
        stores_count: userStores.length,
        products_count: userProducts.length,
        orders_count: userOrders.length,
        customer_orders_count: customerOrders.length,
        total_revenue: totalRevenue,
        has_profile: !!profile,
      };
    });

    return new Response(JSON.stringify({ users }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
