import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const { domain, storeId, expectedToken } = await req.json()
    
    if (!domain || !storeId || !expectedToken) {
      return new Response(
        JSON.stringify({ error: 'Missing required fields: domain, storeId, expectedToken' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log(`Verifying domain: ${domain} for store: ${storeId}`)
    console.log(`Expected TXT token: _ecomets-verify with value: ${expectedToken}`)

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get authorization header for user verification
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify user owns this store
    const userSupabase = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } }
    })
    
    const { data: store, error: storeError } = await userSupabase
      .from('stores')
      .select('id, owner_id')
      .eq('id', storeId)
      .single()

    if (storeError || !store) {
      console.error('Store verification failed:', storeError)
      return new Response(
        JSON.stringify({ error: 'Store not found or access denied' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Clean domain (remove protocol and trailing slashes)
    const cleanDomain = domain.replace(/^https?:\/\//, '').replace(/\/+$/, '').toLowerCase()
    console.log(`Clean domain: ${cleanDomain}`)

    // Expected IP for A record
    const EXPECTED_IP = '185.158.133.1'

    // Perform DNS lookups
    let txtVerified = false
    let aRecordValid = false
    let txtRecords: string[] = []
    let aRecords: string[] = []
    
    try {
      // 1. Check for TXT record verification
      const verifySubdomain = `_ecomets-verify.${cleanDomain}`
      console.log(`Looking up TXT records for: ${verifySubdomain}`)
      
      // Use DNS over HTTPS (Cloudflare)
      const dnsResponse = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${verifySubdomain}&type=TXT`,
        {
          headers: { 'Accept': 'application/dns-json' }
        }
      )
      
      if (dnsResponse.ok) {
        const dnsData = await dnsResponse.json()
        console.log('DNS Response:', JSON.stringify(dnsData))
        
        if (dnsData.Answer) {
          txtRecords = dnsData.Answer
            .filter((record: any) => record.type === 16) // TXT record type
            .map((record: any) => record.data?.replace(/"/g, '') || '')
          
          console.log('Found TXT records:', txtRecords)
          
          // Check if any TXT record matches our expected token
          txtVerified = txtRecords.some(txt => 
            txt === expectedToken || 
            txt === `_ecomets-verify=${expectedToken}` ||
            txt.includes(expectedToken)
          )
        }
      }
      
      // Also check root domain TXT records for _ecomets-verify=token format
      if (!txtVerified) {
        console.log(`Checking root domain TXT records for: ${cleanDomain}`)
        const rootDnsResponse = await fetch(
          `https://cloudflare-dns.com/dns-query?name=${cleanDomain}&type=TXT`,
          {
            headers: { 'Accept': 'application/dns-json' }
          }
        )
        
        if (rootDnsResponse.ok) {
          const rootDnsData = await rootDnsResponse.json()
          console.log('Root DNS Response:', JSON.stringify(rootDnsData))
          
          if (rootDnsData.Answer) {
            const rootTxtRecords = rootDnsData.Answer
              .filter((record: any) => record.type === 16)
              .map((record: any) => record.data?.replace(/"/g, '') || '')
            
            console.log('Found root TXT records:', rootTxtRecords)
            txtRecords = [...txtRecords, ...rootTxtRecords]
            
            txtVerified = rootTxtRecords.some((txt: string) => 
              txt === `_ecomets-verify=${expectedToken}` ||
              txt.includes(`_ecomets-verify=${expectedToken}`)
            )
          }
        }
      }

      // 2. Check A record points to correct IP
      console.log(`Checking A record for: ${cleanDomain}`)
      const aRecordResponse = await fetch(
        `https://cloudflare-dns.com/dns-query?name=${cleanDomain}&type=A`,
        {
          headers: { 'Accept': 'application/dns-json' }
        }
      )

      if (aRecordResponse.ok) {
        const aRecordData = await aRecordResponse.json()
        console.log('A Record DNS Response:', JSON.stringify(aRecordData))

        if (aRecordData.Answer) {
          aRecords = aRecordData.Answer
            .filter((record: any) => record.type === 1) // A record type
            .map((record: any) => record.data || '')

          console.log('Found A records:', aRecords)
          aRecordValid = aRecords.includes(EXPECTED_IP)
        }
      }

      // If checking www subdomain, also check that specifically
      if (cleanDomain.startsWith('www.')) {
        // Already checking the www version
      } else {
        // Also check www version
        const wwwDomain = `www.${cleanDomain}`
        console.log(`Also checking A record for: ${wwwDomain}`)
        const wwwAResponse = await fetch(
          `https://cloudflare-dns.com/dns-query?name=${wwwDomain}&type=A`,
          {
            headers: { 'Accept': 'application/dns-json' }
          }
        )

        if (wwwAResponse.ok) {
          const wwwAData = await wwwAResponse.json()
          if (wwwAData.Answer) {
            const wwwARecords = wwwAData.Answer
              .filter((record: any) => record.type === 1)
              .map((record: any) => record.data || '')
            console.log('Found www A records:', wwwARecords)
          }
        }
      }

    } catch (dnsError) {
      console.error('DNS lookup error:', dnsError)
    }

    // Domain is fully verified only if BOTH TXT ownership AND A record are correct
    const verified = txtVerified && aRecordValid

    // Update or create domain record in database
    const domainData = {
      store_id: storeId,
      domain: cleanDomain,
      status: verified ? 'verified' : 'pending',
      verified_at: verified ? new Date().toISOString() : null,
      ssl_provisioned: false,
    }

    const { data: existingDomain } = await supabase
      .from('store_domains')
      .select('id')
      .eq('store_id', storeId)
      .single()

    if (existingDomain) {
      await supabase
        .from('store_domains')
        .update(domainData)
        .eq('store_id', storeId)
    } else {
      await supabase
        .from('store_domains')
        .insert(domainData)
    }

    // Also update the stores table with domain information
    await supabase
      .from('stores')
      .update({
        custom_domain: cleanDomain,
        domain_verified: verified,
        redirect_to_custom_domain: verified,
      })
      .eq('id', storeId)

    console.log(`Domain verification result: TXT=${txtVerified}, A=${aRecordValid}, Final=${verified}`)

    // Build detailed status message
    let message = ''
    const issues: string[] = []
    
    if (verified) {
      message = 'Domain verified successfully! All DNS records are correctly configured.'
    } else {
      if (!txtVerified) {
        issues.push('TXT verification record not found')
      }
      if (!aRecordValid) {
        issues.push(`A record not pointing to ${EXPECTED_IP} (found: ${aRecords.join(', ') || 'none'})`)
      }
      message = `DNS verification incomplete: ${issues.join('; ')}. DNS propagation can take up to 48 hours.`
    }

    return new Response(
      JSON.stringify({
        verified,
        domain: cleanDomain,
        status: verified ? 'verified' : 'pending',
        checks: {
          txtVerified,
          aRecordValid,
          txtRecordsFound: txtRecords,
          aRecordsFound: aRecords,
          expectedIP: EXPECTED_IP,
        },
        message,
        instructions: verified ? null : {
          aRecord: {
            name: 'A Record (Required)',
            host: '@',
            value: EXPECTED_IP,
            note: 'Points your domain to the correct server',
          },
          wwwRecord: {
            name: 'A Record for www (Required)',
            host: 'www',
            value: EXPECTED_IP,
            note: 'Points www subdomain to the correct server',
          },
          txtRecord: {
            name: 'TXT Record (Required)',
            host: '_ecomets-verify',
            value: expectedToken,
            note: 'Proves domain ownership',
          }
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  } catch (error) {
    console.error('Verification error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'
    return new Response(
      JSON.stringify({ error: 'Internal server error', details: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})