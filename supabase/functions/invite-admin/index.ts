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
    const resendApiKey = Deno.env.get('RESEND_API_KEY');

    // Validate the requesting user's token
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });

    const { data: { user }, error: userError } = await supabaseAuth.auth.getUser();
    if (userError || !user) {
      console.error('getUser error:', userError);
      return new Response(JSON.stringify({ error: 'Invalid token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create service client for admin operations
    const supabaseClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check if requesting user is admin
    const { data: adminRole } = await supabaseClient
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (!adminRole) {
      return new Response(JSON.stringify({ error: 'Admin access required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Parse request body
    const { email, fullName } = await req.json();
    if (!email) {
      return new Response(JSON.stringify({ error: 'Email is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseClient.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email?.toLowerCase() === email.toLowerCase());

    if (existingUser) {
      // User exists - just add admin role if not already admin
      const { data: existingAdminRole } = await supabaseClient
        .from('user_roles')
        .select('id')
        .eq('user_id', existingUser.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (existingAdminRole) {
        return new Response(JSON.stringify({ error: 'User is already an admin' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Add admin role
      const { error: roleError } = await supabaseClient
        .from('user_roles')
        .insert({ user_id: existingUser.id, role: 'admin' });

      if (roleError) {
        console.error('Error adding admin role:', roleError);
        return new Response(JSON.stringify({ error: 'Failed to add admin role' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Admin role added to existing user',
        userId: existingUser.id 
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Create new user with invite
    const { data: inviteData, error: inviteError } = await supabaseClient.auth.admin.inviteUserByEmail(email, {
      data: { full_name: fullName || '' },
    });

    if (inviteError) {
      console.error('Error inviting user:', inviteError);
      return new Response(JSON.stringify({ error: inviteError.message || 'Failed to invite user' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Add admin role for the new user
    if (inviteData.user) {
      const { error: roleError } = await supabaseClient
        .from('user_roles')
        .insert({ user_id: inviteData.user.id, role: 'admin' });

      if (roleError) {
        console.error('Error adding admin role:', roleError);
        // Don't fail the whole request, user was created
      }

      // Create profile for new user
      const { error: profileError } = await supabaseClient
        .from('profiles')
        .insert({ 
          user_id: inviteData.user.id, 
          email: email,
          full_name: fullName || null 
        });

      if (profileError) {
        console.error('Error creating profile:', profileError);
        // Don't fail the whole request
      }
    }

    // Optionally send custom email via Resend if configured
    let emailSent = false;
    if (resendApiKey) {
      try {
        const emailResponse = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${resendApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: 'Ecomets Admin <noreply@ecomets.com>',
            to: [email],
            subject: 'You have been invited as an Admin',
            html: `
              <h1>Welcome to Ecomets Admin!</h1>
              <p>You have been invited to join as an administrator.</p>
              <p>Please check your email for the Supabase invitation link to set up your account.</p>
              <p>Once you've set up your password, you'll have full admin access to the platform.</p>
            `,
          }),
        });
        emailSent = emailResponse.ok;
      } catch (e) {
        console.error('Error sending custom email:', e);
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      message: 'Admin invitation sent',
      userId: inviteData.user?.id,
      emailSent 
    }), {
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
