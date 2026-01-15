/**
 * Cloudflare Worker: Origin Proxy / SNI Adapter
 * 
 * This worker acts as an intermediary between Cloudflare's edge and the Vercel origin.
 * It solves the SSL 525 error by:
 * 1. Receiving requests from Cloudflare edge (with merchant hostname as Host header)
 * 2. Forwarding to Vercel with the correct origin hostname
 * 3. Passing along the original Host header so the app knows which store to serve
 * 
 * Deploy this worker and set its route as the fallback origin for Custom Hostnames.
 */

// Your Vercel deployment URL
const VERCEL_ORIGIN = 'https://e-comets.vercel.app';

// Platform domain for subdomain-based stores
const PLATFORM_DOMAIN = 'e-comets.com';

// Headers to pass through from the original request
const PASSTHROUGH_HEADERS = [
  'accept',
  'accept-encoding',
  'accept-language',
  'cache-control',
  'content-type',
  'content-length',
  'cookie',
  'authorization',
  'x-forwarded-for',
  'x-real-ip',
  'user-agent',
  'referer',
  'origin',
];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const originalHost = request.headers.get('host') || url.hostname;
    
    // Build the new URL pointing to Vercel
    const targetUrl = new URL(url.pathname + url.search, VERCEL_ORIGIN);
    
    // Build headers for the origin request
    const headers = new Headers();
    
    // Pass through allowed headers
    for (const header of PASSTHROUGH_HEADERS) {
      const value = request.headers.get(header);
      if (value) {
        headers.set(header, value);
      }
    }
    
    // CRITICAL: Pass the original Host header so the app knows which store
    // This allows domain-based store resolution to work correctly
    headers.set('X-Forwarded-Host', originalHost);
    headers.set('X-Original-Host', originalHost);
    
    // CRITICAL: Set Host to Vercel origin for proper routing
    // Vercel uses Host header to route to the correct project
    // The original host is passed via X-Forwarded-Host for store resolution
    // NOTE: Do NOT delete 'host' after setting - Headers API is case-insensitive
    headers.set('Host', 'e-comets.vercel.app');
    
    // Add Cloudflare-specific headers for debugging
    headers.set('X-Cloudflare-Worker', 'origin-proxy');
    headers.set('CF-Connecting-IP', request.headers.get('CF-Connecting-IP') || '');
    headers.set('CF-IPCountry', request.headers.get('CF-IPCountry') || '');
    
    try {
      // Forward the request to Vercel
      const response = await fetch(targetUrl.toString(), {
        method: request.method,
        headers: headers,
        body: request.method !== 'GET' && request.method !== 'HEAD' 
          ? request.body 
          : undefined,
        redirect: 'manual', // Don't follow redirects, pass them through
      });
      
      // Clone response headers
      const responseHeaders = new Headers(response.headers);
      
      // Add CORS headers if needed
      responseHeaders.set('Access-Control-Allow-Origin', '*');
      
      // Add debug headers
      responseHeaders.set('X-Served-By', 'cloudflare-origin-proxy');
      responseHeaders.set('X-Original-Host', originalHost);
      
      // Handle redirects - rewrite Location header to use original host
      const location = response.headers.get('Location');
      if (location) {
        try {
          const locationUrl = new URL(location, VERCEL_ORIGIN);
          if (locationUrl.hostname === 'e-comets.vercel.app') {
            locationUrl.hostname = originalHost;
            locationUrl.protocol = 'https:';
            responseHeaders.set('Location', locationUrl.toString());
          }
        } catch (e) {
          // Keep original location if parsing fails
        }
      }
      
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
      });
      
    } catch (error) {
      // Return error response
      return new Response(JSON.stringify({
        error: 'Origin proxy error',
        message: error.message,
        originalHost: originalHost,
        targetUrl: targetUrl.toString(),
      }), {
        status: 502,
        headers: {
          'Content-Type': 'application/json',
          'X-Error-Source': 'cloudflare-origin-proxy',
        },
      });
    }
  },
};
