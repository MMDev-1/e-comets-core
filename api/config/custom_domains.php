<?php

return [

    /*
    |--------------------------------------------------------------------------
    | DNS verification (legacy verify-domain parity)
    |--------------------------------------------------------------------------
    |
    | Merchants point apex @ A record to this IP and publish a TXT proof at
    | _ecomets-verify.<domain> (or root TXT _ecomets-verify=<token>).
    |
    */
    'expected_a_record_ip' => env('CUSTOM_DOMAIN_EXPECTED_A_IP', '185.158.133.1'),

    /*
    |--------------------------------------------------------------------------
    | Cloudflare Custom Hostnames (manage-custom-hostname parity)
    |--------------------------------------------------------------------------
    */
    'fallback_origin_hostname' => env('CLOUDFLARE_CUSTOM_HOST_FALLBACK', 'proxy.e-comets.com'),

    'cloudflare_zone_id' => env('CLOUDFLARE_ZONE_ID'),

    'cloudflare_api_token' => env('CLOUDFLARE_API_TOKEN'),

    'dns_over_https_endpoint' => env('CUSTOM_DOMAIN_DOH_ENDPOINT', 'https://cloudflare-dns.com/dns-query'),

];
