import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// Cloudflare API configuration
const CLOUDFLARE_API_BASE = 'https://api.cloudflare.com/client/v4';
// Use the Worker proxy as the origin to solve SSL 525 errors
// The Worker handles SNI correctly by forwarding to Vercel with proper headers
const FALLBACK_ORIGIN = 'proxy.e-comets.com';

// Platform configuration
const PLATFORM_DOMAIN = 'e-comets.com';
const CLOUDFLARE_IP = '185.158.133.1'; // Fallback origin IP for apex domains

interface CustomHostnameRequest {
  action: 'create' | 'delete' | 'get' | 'verify' | 'retry-ssl';
  hostname?: string;
  storeId?: string;
}

interface CloudflareCustomHostname {
  id: string;
  hostname: string;
  status: string;
  custom_origin_server?: string;
  custom_origin_sni?: string;
  ssl: {
    status: string;
    method: string;
    type: string;
    validation_records?: Array<{
      txt_name: string;
      txt_value: string;
    }>;
    validation_errors?: Array<{
      message: string;
    }>;
  };
  ownership_verification?: {
    type: string;
    name: string;
    value: string;
  };
  ownership_verification_http?: {
    http_url: string;
    http_body: string;
  };
  verification_errors?: string[];
  created_at: string;
}

// Helper to determine if a domain is apex (root) domain
function isApexDomain(domain: string): boolean {
  const parts = domain.replace(/^www\./, '').split('.');
  return parts.length === 2;
}

// Helper to generate DNS instructions based on domain type
function generateDnsInstructions(hostname: string, cfHostname: CloudflareCustomHostname) {
  const isApex = isApexDomain(hostname);
  const instructions: any = {
    domain_type: isApex ? 'apex' : 'subdomain',
    primary_record: null,
    ssl_validation: null,
    ownership: null,
    notes: [],
  };

  // Primary routing record
  if (isApex) {
    // For apex domains, provide both A record and www CNAME options
    instructions.primary_record = {
      type: 'CNAME',
      name: 'www',
      value: FALLBACK_ORIGIN,
      proxy: 'DNS Only (gray cloud)',
      note: 'Point www subdomain to our fallback origin. If your registrar supports CNAME at root, use @ instead.',
    };
    instructions.notes.push(
      'For apex domains (e.g., merchant.com), we recommend using www.merchant.com as the primary URL.',
      'If your registrar does not support CNAME at root, you may need CNAME flattening or redirect www to apex.'
    );
  } else {
    // For subdomains (www.merchant.com or shop.merchant.com)
    const subdomain = hostname.split('.')[0];
    instructions.primary_record = {
      type: 'CNAME',
      name: subdomain,
      value: FALLBACK_ORIGIN,
      proxy: 'DNS Only (gray cloud)',
      note: `Point ${subdomain} to our fallback origin for SSL provisioning.`,
    };
  }

  // SSL validation TXT record
  if (cfHostname.ssl?.validation_records?.[0]) {
    const sslRecord = cfHostname.ssl.validation_records[0];
    let txtName = sslRecord.txt_name;
    if (txtName.endsWith(`.${hostname}`)) {
      txtName = txtName.replace(`.${hostname}`, '');
    }
    instructions.ssl_validation = {
      type: 'TXT',
      name: txtName,
      value: sslRecord.txt_value,
      note: 'Required for SSL certificate validation (DCV)',
    };
  }

  // Ownership verification TXT record
  if (cfHostname.ownership_verification) {
    let txtName = cfHostname.ownership_verification.name;
    if (txtName.endsWith(`.${hostname}`)) {
      txtName = txtName.replace(`.${hostname}`, '');
    }
    instructions.ownership = {
      type: 'TXT',
      name: txtName,
      value: cfHostname.ownership_verification.value,
      note: 'Required for domain ownership verification',
    };
  }

  return instructions;
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const CLOUDFLARE_ZONE_ID = Deno.env.get('CLOUDFLARE_ZONE_ID');
    const CLOUDFLARE_API_TOKEN = Deno.env.get('CLOUDFLARE_API_TOKEN');
    const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!CLOUDFLARE_ZONE_ID || !CLOUDFLARE_API_TOKEN) {
      console.error('Missing Cloudflare configuration');
      return new Response(
        JSON.stringify({ success: false, error: 'Cloudflare not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create Supabase admin client
    const supabaseAdmin = createClient(SUPABASE_URL!, SUPABASE_SERVICE_ROLE_KEY!);

    // Verify user is authenticated
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const supabaseClient = createClient(
      SUPABASE_URL!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      console.error('Auth error:', authError);
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: CustomHostnameRequest = await req.json();
    const { action, hostname, storeId } = body;

    console.log(`[manage-custom-hostname] Action: ${action}, Hostname: ${hostname}, StoreId: ${storeId}`);

    // Verify user owns the store
    if (storeId) {
      const { data: store, error: storeError } = await supabaseClient
        .from('stores')
        .select('id, owner_id')
        .eq('id', storeId)
        .single();

      if (storeError || !store || store.owner_id !== user.id) {
        console.error('Store ownership verification failed:', storeError);
        return new Response(
          JSON.stringify({ success: false, error: 'You do not own this store' }),
          { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    const cfHeaders = {
      'Authorization': `Bearer ${CLOUDFLARE_API_TOKEN}`,
      'Content-Type': 'application/json',
    };

    switch (action) {
      case 'create': {
        if (!hostname || !storeId) {
          return new Response(
            JSON.stringify({ success: false, error: 'Hostname and storeId are required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Clean the hostname
        const cleanHostname = hostname.toLowerCase()
          .replace(/^https?:\/\//, '')
          .replace(/\/.*$/, '')
          .trim();

        console.log(`[create] Registering custom hostname: ${cleanHostname} with fallback origin: ${FALLBACK_ORIGIN}`);

        // Create custom hostname in Cloudflare with fallback origin for SaaS
        const createResponse = await fetch(
          `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames`,
          {
            method: 'POST',
            headers: cfHeaders,
             body: JSON.stringify({
               hostname: cleanHostname,
               // IMPORTANT: route to our shared fallback origin so we don't need to add
               // customer hostnames to the deployment provider.
               custom_origin_server: FALLBACK_ORIGIN,
               ssl: {
                 method: 'txt',
                 type: 'dv',
                 settings: {
                   min_tls_version: '1.2',
                   http2: 'on',
                 },
                 bundle_method: 'ubiquitous',
                 wildcard: false,
               },
             }),
          }
        );

        const createResult = await createResponse.json();
        console.log('[create] Cloudflare response:', JSON.stringify(createResult));

        let cfHostname: CloudflareCustomHostname;

        // Handle duplicate hostname error (code 1406)
        if (!createResult.success) {
          const firstError = createResult.errors?.[0];
          const errorCode = firstError?.code;

          if (errorCode === 1406) {
            console.log('[create] Duplicate hostname detected, fetching existing...');

            // Fetch existing hostname from Cloudflare
            const listResponse = await fetch(
              `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames?hostname=${encodeURIComponent(cleanHostname)}`,
              { headers: cfHeaders }
            );

            const listResult = await listResponse.json();
            console.log('[create] List response:', JSON.stringify(listResult));

            const existing = listResult?.result?.[0];
            if (!listResult?.success || !existing) {
              return new Response(
                JSON.stringify({ 
                  success: false, 
                  error: 'This domain is already registered but could not be retrieved. Please contact support.',
                  details: createResult.errors 
                }),
                { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }

            cfHostname = existing;
          } else {
            const errorMessage = firstError?.message || 'Failed to create custom hostname';
            console.error('[create] Cloudflare error:', errorMessage);
            return new Response(
              JSON.stringify({ success: false, error: errorMessage, details: createResult.errors }),
              { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
        } else {
          cfHostname = createResult.result;
        }

        // Store in database
        const { error: dbError } = await supabaseAdmin
          .from('store_domains')
          .upsert({
            store_id: storeId,
            domain: cleanHostname,
            status: 'pending_verification',
            cloudflare_hostname_id: cfHostname.id,
            ssl_status: cfHostname.ssl?.status || 'pending_validation',
            ssl_provisioned: false,
            verification_txt_name: cfHostname.ownership_verification?.name || cfHostname.ssl?.validation_records?.[0]?.txt_name,
            verification_txt_value: cfHostname.ownership_verification?.value || cfHostname.ssl?.validation_records?.[0]?.txt_value,
            updated_at: new Date().toISOString(),
          }, { onConflict: 'store_id' });

        if (dbError) {
          console.error('[create] Database error:', dbError);
        }

        // Update stores table
        await supabaseAdmin
          .from('stores')
          .update({
            custom_domain: cleanHostname,
            domain_verified: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', storeId);

        console.log(`[create] Successfully registered ${cleanHostname}`);

        // Generate comprehensive DNS instructions
        const dnsInstructions = generateDnsInstructions(cleanHostname, cfHostname);

        return new Response(
          JSON.stringify({
            success: true,
            hostname: cfHostname.hostname,
            hostnameId: cfHostname.id,
            status: cfHostname.status,
            ssl: cfHostname.ssl,
            ownership_verification: cfHostname.ownership_verification,
            verification_records: cfHostname.ssl?.validation_records,
            instructions: dnsInstructions,
            fallback_origin: FALLBACK_ORIGIN,
            platform_domain: PLATFORM_DOMAIN,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'get': {
        if (!storeId) {
          return new Response(
            JSON.stringify({ success: false, error: 'storeId is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get hostname ID from database
        const { data: domainData } = await supabaseAdmin
          .from('store_domains')
          .select('cloudflare_hostname_id, domain')
          .eq('store_id', storeId)
          .single();

        if (!domainData?.cloudflare_hostname_id) {
          return new Response(
            JSON.stringify({ success: false, error: 'No custom hostname found for this store', notFound: true }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        console.log(`[get] Fetching status for hostname ID: ${domainData.cloudflare_hostname_id}`);

        const getResponse = await fetch(
          `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames/${domainData.cloudflare_hostname_id}`,
          { headers: cfHeaders }
        );

        const getResult = await getResponse.json();
        console.log('[get] Cloudflare response:', JSON.stringify(getResult));

        if (!getResult.success) {
          const firstError = getResult.errors?.[0];
          
          // Handle "hostname not found" error (1436) - clean up stale database record
          if (firstError?.code === 1436) {
            console.log('[get] Hostname not found in Cloudflare, cleaning up stale database record');
            
            // Remove stale record from database
            await supabaseAdmin
              .from('store_domains')
              .delete()
              .eq('store_id', storeId);

            await supabaseAdmin
              .from('stores')
              .update({
                custom_domain: null,
                domain_verified: false,
                redirect_to_custom_domain: false,
                updated_at: new Date().toISOString(),
              })
              .eq('id', storeId);

            return new Response(
              JSON.stringify({ 
                success: false, 
                error: 'Domain registration expired or was removed. Please register again.',
                notFound: true,
                cleaned: true,
              }),
              { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
            );
          }
          
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to get hostname status', details: getResult.errors }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const cfHostname: CloudflareCustomHostname = getResult.result;

        // If this hostname was created without an explicit custom origin (older deployment),
        // Cloudflare will attempt to TLS-handshake with the customer hostname at the origin.
        // Ensure we pin the origin server to our shared fallback.
        if (cfHostname.id && cfHostname.custom_origin_server !== FALLBACK_ORIGIN) {
          console.log('[get] Ensuring custom origin server is set to fallback origin');
          const patchResp = await fetch(
            `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames/${cfHostname.id}`,
            {
              method: 'PATCH',
              headers: cfHeaders,
              body: JSON.stringify({
                custom_origin_server: FALLBACK_ORIGIN,
              }),
            }
          );
          const patchJson = await patchResp.json();
          console.log('[get] Patch origin response:', JSON.stringify(patchJson));
          if (patchJson?.success) {
            cfHostname.custom_origin_server = FALLBACK_ORIGIN;
          }
        }

        const isActive = cfHostname.status === 'active' && cfHostname.ssl?.status === 'active';

        // Update database with latest status
        await supabaseAdmin
          .from('store_domains')
          .update({
            status: isActive ? 'verified' : cfHostname.status === 'pending' ? 'pending_verification' : cfHostname.status,
            ssl_status: cfHostname.ssl?.status,
            ssl_provisioned: cfHostname.ssl?.status === 'active',
            verified_at: isActive ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq('store_id', storeId);

        await supabaseAdmin
          .from('stores')
          .update({
            domain_verified: isActive,
            updated_at: new Date().toISOString(),
          })
          .eq('id', storeId);

        console.log(`[get] Status: ${cfHostname.status}, SSL: ${cfHostname.ssl?.status}, Active: ${isActive}`);

        // Generate DNS instructions for the response
        const dnsInstructions = generateDnsInstructions(cfHostname.hostname, cfHostname);

        return new Response(
          JSON.stringify({
            success: true,
            hostname: cfHostname.hostname,
            hostnameId: cfHostname.id,
            status: cfHostname.status,
            ssl: cfHostname.ssl,
            ownership_verification: cfHostname.ownership_verification,
            verification_errors: cfHostname.verification_errors,
            isActive,
            instructions: dnsInstructions,
            fallback_origin: FALLBACK_ORIGIN,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'verify': {
        if (!storeId) {
          return new Response(
            JSON.stringify({ success: false, error: 'storeId is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get hostname ID from database
        const { data: domainData } = await supabaseAdmin
          .from('store_domains')
          .select('cloudflare_hostname_id, domain')
          .eq('store_id', storeId)
          .single();

        if (!domainData?.cloudflare_hostname_id) {
          return new Response(
            JSON.stringify({ success: false, error: 'No custom hostname found for this store' }),
            { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        console.log(`[verify] Checking verification for hostname ID: ${domainData.cloudflare_hostname_id}`);

        // Fetch latest status from Cloudflare (this also triggers re-verification)
        const verifyResponse = await fetch(
          `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames/${domainData.cloudflare_hostname_id}`,
          { headers: cfHeaders }
        );

        const verifyResult = await verifyResponse.json();
        console.log('[verify] Cloudflare response:', JSON.stringify(verifyResult));

        if (!verifyResult.success) {
          return new Response(
            JSON.stringify({ success: false, error: 'Failed to verify hostname', details: verifyResult.errors }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        const cfHostname: CloudflareCustomHostname = verifyResult.result;

        // Ensure custom origin server is set to our shared fallback to prevent origin mismatch.
        if (cfHostname.id && cfHostname.custom_origin_server !== FALLBACK_ORIGIN) {
          console.log('[verify] Ensuring custom origin server is set to fallback origin');
          const patchResp = await fetch(
            `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames/${cfHostname.id}`,
            {
              method: 'PATCH',
              headers: cfHeaders,
              body: JSON.stringify({
                custom_origin_server: FALLBACK_ORIGIN,
              }),
            }
          );
          const patchJson = await patchResp.json();
          console.log('[verify] Patch origin response:', JSON.stringify(patchJson));
          if (patchJson?.success) {
            cfHostname.custom_origin_server = FALLBACK_ORIGIN;
          }
        }

        const isVerified = cfHostname.status === 'active' && cfHostname.ssl?.status === 'active';

        // Update database
        await supabaseAdmin
          .from('store_domains')
          .update({
            status: isVerified ? 'verified' : cfHostname.status === 'pending' ? 'pending_verification' : cfHostname.status,
            ssl_status: cfHostname.ssl?.status,
            ssl_provisioned: cfHostname.ssl?.status === 'active',
            verified_at: isVerified ? new Date().toISOString() : null,
            updated_at: new Date().toISOString(),
          })
          .eq('store_id', storeId);

        await supabaseAdmin
          .from('stores')
          .update({
            domain_verified: isVerified,
            updated_at: new Date().toISOString(),
          })
          .eq('id', storeId);

        console.log(`[verify] Verified: ${isVerified}, Status: ${cfHostname.status}, SSL: ${cfHostname.ssl?.status}`);

        return new Response(
          JSON.stringify({
            success: true,
            verified: isVerified,
            hostname: cfHostname.hostname,
            status: cfHostname.status,
            ssl: cfHostname.ssl,
            verification_errors: cfHostname.verification_errors,
            ssl_validation_errors: cfHostname.ssl?.validation_errors,
            message: isVerified 
              ? `Domain verified and SSL active! Your store is live at https://${cfHostname.hostname}` 
              : `Verification in progress. Hostname: ${cfHostname.status}, SSL: ${cfHostname.ssl?.status}. Please ensure DNS records are configured correctly.`,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      case 'delete': {
        if (!storeId) {
          return new Response(
            JSON.stringify({ success: false, error: 'storeId is required' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Get hostname ID from database
        const { data: domainData } = await supabaseAdmin
          .from('store_domains')
          .select('cloudflare_hostname_id, domain')
          .eq('store_id', storeId)
          .single();

        if (domainData?.cloudflare_hostname_id) {
          console.log(`[delete] Removing hostname ID: ${domainData.cloudflare_hostname_id}`);

          // Delete from Cloudflare
          const deleteResponse = await fetch(
            `${CLOUDFLARE_API_BASE}/zones/${CLOUDFLARE_ZONE_ID}/custom_hostnames/${domainData.cloudflare_hostname_id}`,
            { method: 'DELETE', headers: cfHeaders }
          );

          const deleteResult = await deleteResponse.json();
          console.log('[delete] Cloudflare response:', JSON.stringify(deleteResult));

          if (!deleteResult.success) {
            console.error('[delete] Failed to delete from Cloudflare:', deleteResult.errors);
            // Continue anyway to clean up database
          }
        }

        // Remove from database
        await supabaseAdmin
          .from('store_domains')
          .delete()
          .eq('store_id', storeId);

        await supabaseAdmin
          .from('stores')
          .update({
            custom_domain: null,
            domain_verified: false,
            redirect_to_custom_domain: false,
            updated_at: new Date().toISOString(),
          })
          .eq('id', storeId);

        console.log(`[delete] Successfully removed domain for store ${storeId}`);

        return new Response(
          JSON.stringify({ success: true, message: 'Custom hostname removed' }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      default:
        return new Response(
          JSON.stringify({ success: false, error: 'Invalid action' }),
          { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
    }
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Internal server error';
    console.error('[manage-custom-hostname] Error:', errorMessage);
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
