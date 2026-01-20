# E-COMETS Deployment Checklist

## Pre-Deployment Health Check Summary

### ✅ Completed Checks

| Category | Status | Notes |
|----------|--------|-------|
| Console Errors | ✅ Clean | No runtime errors detected |
| Network Errors | ✅ Clean | No failed requests |
| Vite Config | ✅ Valid | Standard React+Vite setup |
| Vercel Config | ✅ Valid | SPA rewrites + asset caching configured |
| Index HTML | ✅ Valid | SEO meta tags, OG tags present |
| App Routing | ✅ Valid | All routes defined with catch-all 404 |
| React Entry | ✅ Valid | StrictMode enabled |
| robots.txt | ✅ Valid | Search engines allowed |
| Supabase Config | ✅ Fixed | Project ID corrected to `tnduyridyotplezbmvrc` |

---

## Environment Variables for Vercel

Add these environment variables in Vercel Dashboard → Settings → Environment Variables:

### Required Variables

```bash
VITE_SUPABASE_PROJECT_ID=tnduyridyotplezbmvrc
VITE_SUPABASE_URL=https://tnduyridyotplezbmvrc.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRuZHV5cmlkeW90cGxlemJtdnJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg0MDQyODUsImV4cCI6MjA4Mzk4MDI4NX0.XjowFPIseartnECdQepgP-MFhTCxfMa4_vLWEVc1Lmo
```

---

## Supabase Edge Function Secrets

Configure these secrets in Supabase Dashboard → Settings → Edge Functions:

### For Email Notifications
- `RESEND_API_KEY` - Get from resend.com

### For Custom Domains (Cloudflare)
- `CLOUDFLARE_ZONE_ID` - Your Cloudflare zone ID for e-comets.com
- `CLOUDFLARE_API_TOKEN` - Cloudflare API token with Custom Hostnames permissions

### For AI Features
- `OPENAI_API_KEY` - For AI content generation

### Auto-provided by Supabase (no action needed)
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_ANON_KEY`

---

## Database RLS Warnings

The following tables have RLS enabled but no policies (INFO level - review needed):

These are non-blocking but should be reviewed for production:
- Some tables may need explicit RLS policies for proper security
- Core tables (products, categories, orders, stores) have policies configured

---

## Cloudflare Setup (Custom Domains)

### 1. Deploy the Cloudflare Worker

```bash
cd cloudflare-worker
wrangler deploy
```

### 2. Configure Custom Hostname Fallback Origin

In Cloudflare Dashboard → SSL/TLS → Custom Hostnames:
- Set fallback origin to: `proxy.e-comets.com` (your worker URL)

### 3. DNS for Main Platform Domain

For `e-comets.com`:
```
A     @     185.158.133.1
A     www   185.158.133.1
CNAME proxy [your-worker].workers.dev
```

---

## Vercel Configuration

### Build Settings

```json
{
  "framework": "vite",
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "installCommand": "npm install"
}
```

### vercel.json (Already Configured ✅)

- SPA rewrites for client-side routing
- Asset caching headers for performance

---

## Post-Deployment Verification

### 1. Core Routes Test

- [ ] `/` - Landing page loads
- [ ] `/auth` - Authentication page loads
- [ ] `/dashboard` - Dashboard loads (requires auth)
- [ ] `/store/[slug]` - Storefront loads
- [ ] `/track-order` - Order tracking loads

### 2. Supabase Connection Test

- [ ] Auth - Login/Signup works
- [ ] Database - Products load on storefront
- [ ] Storage - Images load correctly
- [ ] Edge Functions - Order emails work

### 3. Custom Domain Test (if configured)

- [ ] `[subdomain].e-comets.com` resolves to correct store
- [ ] Custom domains (merchant's own) resolve correctly
- [ ] SSL certificates provisioned

---

## Edge Functions Status

| Function | Purpose | JWT Verify |
|----------|---------|------------|
| ai-recommendations | Product recommendations | ❌ Public |
| check-low-stock | Inventory alerts | ❌ Public |
| dispatch-webhook | Webhook delivery | ❌ Public |
| generate-content | AI content | ❌ Public |
| generate-homepage | AI homepage builder | ❌ Public |
| generate-product-content | AI product descriptions | ❌ Public |
| generate-section-content | AI section content | ❌ Public |
| generate-section-image | AI images | ❌ Public |
| manage-custom-hostname | Domain management | ❌ (has internal auth) |
| send-contact-email | Contact form emails | ❌ Public |
| send-order-email | Order notifications | ❌ Public |
| send-subscription-email | Subscription emails | ❌ Public |
| shopify-sync | Shopify migration | ❌ Public |
| verify-domain | Domain verification | ❌ Public |

---

## Quick Troubleshooting

### Blank Page on Load
1. Check browser console for errors
2. Verify environment variables are set
3. Check Supabase connection

### Auth Not Working
1. Verify Supabase URL and anon key
2. Check auth providers in Supabase dashboard
3. Verify redirect URLs in Supabase auth settings

### Images Not Loading
1. Check Supabase Storage bucket permissions
2. Verify bucket is public or RLS allows access

### Custom Domain Not Working
1. Check DNS propagation (dnschecker.org)
2. Verify Cloudflare worker is deployed
3. Check edge function logs for errors

---

## Support Resources

- Supabase Dashboard: https://supabase.com/dashboard/project/tnduyridyotplezbmvrc
- Edge Function Logs: https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/functions
- Cloudflare Dashboard: https://dash.cloudflare.com
