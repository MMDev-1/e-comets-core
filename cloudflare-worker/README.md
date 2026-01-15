# E-Comets Origin Proxy Worker

This Cloudflare Worker solves the **SSL 525 error** for custom merchant domains by acting as an SNI adapter between Cloudflare's edge and the Vercel origin.

**Worker Custom Domain:** `proxy.e-comets.com`

This is the origin used by all Custom Hostnames in Cloudflare SSL for SaaS.

Setting `custom_origin_sni` requires enterprise-level access (error 1456).

## The Solution

This Worker acts as the origin:
1. Cloudflare sends request to Worker (no TLS issue - it's internal)
2. Worker forwards to `e-comets.vercel.app` with correct SNI
3. Worker passes original Host via `X-Forwarded-Host` header
4. App resolves store based on original hostname

## Deployment Steps

### 1. Install Wrangler CLI
```bash
npm install -g wrangler
wrangler login
```

### 2. Deploy the Worker
```bash
cd cloudflare-worker
wrangler deploy
```

### 3. Configure Worker Route

In Cloudflare Dashboard → Workers & Pages → e-comets-origin-proxy:

**Option A: Add Route**
- Go to your zone (e-comets.com) → Workers Routes
- Add route: `*fallback.e-comets.com/*` → `e-comets-origin-proxy`

**Option B: Custom Domain (Recommended)**
- In Worker settings → Triggers → Custom Domains
- Add: `origin-proxy.e-comets.com`
- Update edge function to use this as fallback origin

### 4. Update DNS

Ensure `fallback.e-comets.com` points to Cloudflare (proxied) so the Worker route activates.

### 5. Update Edge Function (if using Option B)

Change `FALLBACK_ORIGIN` in `manage-custom-hostname/index.ts`:
```typescript
const FALLBACK_ORIGIN = 'origin-proxy.e-comets.com';
```

## Testing

```bash
curl -I https://www.mysticmusk.com
# Should return 200 with X-Served-By: cloudflare-origin-proxy
```

## How It Works

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Customer      │     │   Cloudflare    │     │   Cloudflare    │
│   Browser       │────▶│   Edge + SSL    │────▶│   Worker        │
│                 │     │   for SaaS      │     │   (origin-proxy)│
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                         │
                               Host: e-comets.vercel.app │
                               X-Forwarded-Host: www.mysticmusk.com
                                                         ▼
                                                ┌─────────────────┐
                                                │   Vercel        │
                                                │   (origin)      │
                                                └─────────────────┘
```

## Headers Passed Through

| Header | Purpose |
|--------|---------|
| `X-Forwarded-Host` | Original merchant hostname |
| `X-Original-Host` | Same as above (backup) |
| `CF-Connecting-IP` | Visitor's real IP |
| `CF-IPCountry` | Visitor's country |
| `Cookie`, `Authorization` | Auth/session data |

## Troubleshooting

### Still getting 525?
- Ensure Worker route is active
- Check Workers dashboard for errors
- Verify DNS is proxied (orange cloud)

### Store not found?
- Check `X-Forwarded-Host` is being read by the app
- Update `DomainBasedStoreResolver` to check this header
