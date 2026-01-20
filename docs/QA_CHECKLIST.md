# QA Checklist - Dashboard Settings & Features

## Overview
Complete testing checklist for all dashboard settings tabs covering feature functionality and integration testing.

---

## 1. Store Settings (`/dashboard/settings`)

### 1.1 General Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Store name update | Enter new store name → Save | Name persists after refresh | ☐ |
| Store name validation | Try empty name → Save | Error toast "Store name is required" | ☐ |
| Store slug display | View slug field | Read-only, shows current slug | ☐ |
| Copy slug to clipboard | Click copy button | Toast "Copied to clipboard!" | ☐ |
| Store description | Enter description → Save | Description persists, shows in storefront footer | ☐ |

### 1.2 Branding Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Logo upload | Upload PNG/JPG <5MB | Logo preview updates, persists after save | ☐ |
| Logo upload - oversized | Upload file >5MB | Error message shown | ☐ |
| Banner upload | Upload banner image | Banner preview updates | ☐ |
| Logo URL input | Enter valid URL → Save | Logo displays from URL | ☐ |
| Primary color picker | Select color from presets | Color applies to preview | ☐ |
| Custom primary color | Enter hex code → Save | Custom color persists | ☐ |

### 1.3 SEO Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Meta title | Enter title → Save | Title <60 chars validates, persists | ☐ |
| Meta description | Enter description → Save | Description <160 chars validates | ☐ |
| OG Image URL | Enter image URL → Save | OG image set for social sharing | ☐ |
| Keywords | Enter comma-separated keywords | Keywords persist and apply | ☐ |

### 1.4 Footer Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Add quick link | Click "+" → Enter label/URL | New link appears in list | ☐ |
| Edit quick link | Modify existing link → Save | Changes persist | ☐ |
| Remove quick link | Click trash icon | Link removed from list | ☐ |
| Add support link | Click "+" → Enter label/URL | Link added to support section | ☐ |
| Footer links on storefront | View storefront footer | Links display correctly | ☐ |

### 1.5 Contact Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Email address | Enter email → Save | Email persists, validates format | ☐ |
| Phone number | Enter phone → Save | Phone number persists | ☐ |
| WhatsApp number | Enter WhatsApp number | Number used for WhatsApp widget | ☐ |
| Address | Enter physical address | Address displays in footer | ☐ |
| Social links (Facebook) | Enter URL → Save | Icon displays in storefront | ☐ |
| Social links (Instagram) | Enter URL → Save | Icon displays in storefront | ☐ |
| Social links (Twitter) | Enter URL → Save | Icon displays in storefront | ☐ |
| Social links (YouTube) | Enter URL → Save | Icon displays in storefront | ☐ |
| Social links (TikTok) | Enter URL → Save | Icon displays in storefront | ☐ |

### 1.6 Progress Tracking
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Completion percentage | Complete various fields | Percentage updates accurately | ☐ |
| Completion badges | Complete name, logo, etc. | Badges turn from outline to filled | ☐ |

---

## 2. Shipping Methods (`/dashboard/shipping`)

### 2.1 CRUD Operations
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View shipping methods | Navigate to tab | List displays existing methods | ☐ |
| Create method | Click "Add Method" → Fill form → Save | Method appears in list | ☐ |
| Create method - name required | Leave name empty → Save | Error "Name is required" | ☐ |
| Edit method | Click edit icon → Modify → Save | Changes persist | ☐ |
| Delete method | Click delete → Confirm | Method removed from list | ☐ |
| Toggle active status | Click switch | Status toggles, persists | ☐ |

### 2.2 Preset Methods
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Free Shipping preset | Click preset card | Form pre-fills with $0, 3-7 days | ☐ |
| Standard preset | Click preset card | Form pre-fills with $5, 5-7 days | ☐ |
| Express preset | Click preset card | Form pre-fills with $15, 2-3 days | ☐ |
| Same Day preset | Click preset card | Form pre-fills with $25, 0-1 days | ☐ |

### 2.3 Stats Cards
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Total methods count | Add/remove methods | Count updates | ☐ |
| Active count | Toggle methods on/off | Active count updates | ☐ |
| Free options count | Add free ($0) methods | Free count updates | ☐ |
| Average price | Add methods with prices | Average calculates correctly | ☐ |

### 2.4 Search & Filter
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Search by name | Type method name | List filters to matching | ☐ |
| Search by description | Type description text | List filters to matching | ☐ |
| Empty search results | Search non-existent | "No methods match" message | ☐ |

### 2.5 Checkout Integration
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Active methods at checkout | Add items → Proceed to checkout | Only active methods shown | ☐ |
| Shipping price applied | Select method → View total | Shipping added to order total | ☐ |
| Estimated days display | Select method at checkout | Days range shown | ☐ |

---

## 3. Payment Methods (`/dashboard/payments`)

### 3.1 CRUD Operations
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View payment methods | Navigate to tab | List displays existing methods | ☐ |
| Create COD | Select type → Fill form → Save | COD method created | ☐ |
| Create Whish Transfer | Select type → Fill form → Save | Method with upload requirement | ☐ |
| Create OMT Transfer | Select type → Fill form → Save | Method with upload requirement | ☐ |
| Create Bank Transfer | Select type → Fill form → Save | Bank transfer method created | ☐ |
| Edit method | Click edit → Modify → Save | Changes persist | ☐ |
| Delete method | Click delete → Confirm | Method removed | ☐ |
| Toggle active status | Click switch | Status toggles, persists | ☐ |

### 3.2 Payment Type Features
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| COD - default instructions | Create COD | Instructions pre-filled | ☐ |
| Whish - upload required badge | Create Whish method | "Invoice Upload Required" shown | ☐ |
| OMT - upload required badge | Create OMT method | "Invoice Upload Required" shown | ☐ |
| Bank transfer instructions | Create bank method | Bank details template shown | ☐ |
| Custom instructions | Modify instructions → Save | Custom text persists | ☐ |

### 3.3 Stats Cards
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Total methods count | Add/remove methods | Count updates | ☐ |
| Active count | Toggle methods | Active count updates | ☐ |
| Methods with upload | Add upload-required types | Upload count updates | ☐ |
| COD enabled indicator | Enable/disable COD | Indicator updates | ☐ |

### 3.4 Checkout Integration
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Active methods at checkout | Go to checkout | Only active methods shown | ☐ |
| Instructions displayed | Select method | Method instructions shown | ☐ |
| Upload-required flow | Select Whish/OMT | Upload field appears | ☐ |
| COD order completion | Select COD → Place order | Order created successfully | ☐ |

---

## 4. Notification Settings (`/dashboard/notifications`)

### 4.1 Email Alerts Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Master toggle | Toggle email notifications | All alerts enabled/disabled | ☐ |
| Notification email | Enter email → Save | Email saved for alerts | ☐ |
| New orders alert | Toggle on → Save | New order emails sent | ☐ |
| Low stock alert | Toggle on → Save | Low stock emails triggered | ☐ |
| Customer signups alert | Toggle on → Save | Signup notifications sent | ☐ |
| Order shipped alert | Toggle on → Save | Shipping confirmation emails | ☐ |
| Refund requests alert | Toggle on → Save | Refund notifications sent | ☐ |

### 4.2 WhatsApp Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Phone number | Enter number → Save | Number saved for WhatsApp | ☐ |
| Confirmed template | Edit template → Save | Custom message saved | ☐ |
| Processing template | Edit template → Save | Custom message saved | ☐ |
| Shipped template | Edit template → Save | Custom message saved | ☐ |
| Delivered template | Edit template → Save | Custom message saved | ☐ |
| Canceled template | Edit template → Save | Custom message saved | ☐ |
| Reset template | Click reset icon | Template reverts to default | ☐ |
| Template preview | View preview section | Variables replaced with sample data | ☐ |

### 4.3 Email Templates Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Confirmed email subject | Edit subject → Save | Custom subject saved | ☐ |
| Confirmed email body | Edit body → Save | Custom body saved | ☐ |
| Processing email | Edit subject/body → Save | Template saved | ☐ |
| Shipped email | Edit subject/body → Save | Template saved | ☐ |
| Delivered email | Edit subject/body → Save | Template saved | ☐ |
| Canceled email | Edit subject/body → Save | Template saved | ☐ |
| Reset email template | Click reset | Template reverts to default | ☐ |

### 4.4 Chat Widget Tab
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Widget enabled toggle | Toggle on/off | Widget shows/hides on storefront | ☐ |
| Widget position | Select bottom-left/right | Widget position changes | ☐ |
| Button color | Select from presets | Widget button color changes | ☐ |
| Custom button color | Enter hex code | Custom color applies | ☐ |
| Welcome message | Edit message → Save | Message shows in widget | ☐ |
| Response time text | Edit text → Save | Text shows in widget | ☐ |
| Header title | Edit title → Save | Title shows in widget header | ☐ |

### 4.5 Stats Cards
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Active alerts count | Toggle alerts | Count updates | ☐ |
| Email status | Toggle email notifications | On/Off indicator updates | ☐ |
| WhatsApp status | Enter/clear phone | Set/Not Set indicator | ☐ |
| Widget status | Toggle widget | On/Off indicator updates | ☐ |

---

## 5. Custom Domain (`/dashboard/domain`)

### 5.1 Prerequisites
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Plan restriction | View with Starter plan | Upgrade prompt shown | ☐ |
| Domain access - Grow+ | View with Grow/Business plan | Full UI accessible | ☐ |

### 5.2 Platform URLs
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Subdomain display | View platform URL section | `{slug}.e-comets.com` shown | ☐ |
| Copy subdomain URL | Click copy button | URL copied to clipboard | ☐ |
| Open preview URL | Click external link | Storefront opens in new tab | ☐ |

### 5.3 Domain Registration
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Valid domain format | Enter `shop.example.com` | Validation passes | ☐ |
| Invalid domain format | Enter `not-a-domain` | Error "Invalid domain format" | ☐ |
| Platform domain blocked | Enter `test.e-comets.com` | Error "Cannot use platform domain" | ☐ |
| Register domain | Enter valid domain → Connect | Domain registered with Cloudflare | ☐ |
| DNS records generated | After registration | CNAME and TXT records shown | ☐ |

### 5.4 DNS Configuration Display
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| CNAME record display | View DNS section | Routing CNAME to `proxy.e-comets.com` | ☐ |
| TXT records display | View DNS section | Ownership & SSL validation TXT records | ☐ |
| Copy DNS values | Click copy buttons | Values copied correctly | ☐ |
| Apex domain handling | Enter `example.com` | www CNAME + optional root CNAME shown | ☐ |
| Subdomain handling | Enter `shop.example.com` | Single CNAME for subdomain | ☐ |

### 5.5 Status & Verification
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Pending status | Before DNS configured | "Pending Verification" badge | ☐ |
| Refresh status | Click refresh button | Status fetched from Cloudflare | ☐ |
| Active status | After DNS propagation | "Live" badge with green check | ☐ |
| SSL active | After full verification | SSL status shows active | ☐ |
| Verification errors | Incorrect DNS | Error messages displayed | ☐ |

### 5.6 Domain Management
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Remove domain | Click Remove → Confirm | Domain disconnected, cleared | ☐ |
| Redirect toggle | Enable/disable redirect | Subdomain redirects to custom domain | ☐ |
| Redirect setting persists | Toggle → Refresh page | Setting maintained | ☐ |

---

## 6. Webhook Integrations (`/dashboard/webhooks`)

### 6.1 CRUD Operations
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View webhooks | Navigate to tab | List displays configured webhooks | ☐ |
| Create webhook | Add endpoint URL + events | Webhook created | ☐ |
| Edit webhook | Modify URL/events → Save | Changes persist | ☐ |
| Delete webhook | Click delete → Confirm | Webhook removed | ☐ |
| Toggle active status | Click switch | Status toggles | ☐ |

### 6.2 Event Subscriptions
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Order created event | Subscribe → Create order | Webhook triggered | ☐ |
| Order updated event | Subscribe → Update order | Webhook triggered | ☐ |
| Order status changed | Subscribe → Change status | Webhook triggered | ☐ |
| Product created event | Subscribe → Add product | Webhook triggered | ☐ |
| Product updated event | Subscribe → Edit product | Webhook triggered | ☐ |
| Customer created event | Subscribe → New customer | Webhook triggered | ☐ |

### 6.3 Payload Verification
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Signature generation | Trigger webhook | X-Webhook-Signature header present | ☐ |
| Payload structure | Inspect webhook payload | Correct JSON format | ☐ |
| Event type in payload | Inspect payload | `event_type` field correct | ☐ |

---

## 7. Staff Access (`/dashboard/staff`)

### 7.1 Plan Gating
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Starter plan | View with Starter | Upgrade prompt shown | ☐ |
| Grow+ plan | View with Grow/Business | Staff management accessible | ☐ |

### 7.2 Staff Management
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Invite staff | Enter email → Send invite | Invitation email sent | ☐ |
| View staff list | Navigate to tab | Current staff displayed | ☐ |
| Remove staff | Click remove → Confirm | Staff access revoked | ☐ |
| Role assignment | Assign role to staff | Permissions updated | ☐ |

---

## 8. Activity Log (`/dashboard/activity`)

### 8.1 Log Display
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| View activity log | Navigate to tab | Recent activities listed | ☐ |
| Activity types | Perform various actions | Actions logged correctly | ☐ |
| Timestamp display | View log entries | Relative time shown (e.g., "2 hours ago") | ☐ |
| User attribution | View log entries | Actor name/email shown | ☐ |

### 8.2 Filtering
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Filter by type | Select activity type | List filters accordingly | ☐ |
| Date range filter | Select date range | Activities within range shown | ☐ |
| Search activities | Enter search term | Matching activities shown | ☐ |

---

## 9. Subscription Manager (`/dashboard/subscription`)

### 9.1 Plan Display
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Current plan shown | View subscription tab | Active plan highlighted | ☐ |
| Plan features listed | View plan cards | All features listed | ☐ |
| Pricing displayed | View plan cards | Monthly price shown | ☐ |

### 9.2 Plan Actions
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Upgrade flow | Click Upgrade on higher plan | Upgrade process initiated | ☐ |
| Downgrade flow | Click on lower plan | Downgrade warnings shown | ☐ |
| Trial status | View during trial | Days remaining shown | ☐ |
| Trial expiry | After trial ends | Prompt to upgrade | ☐ |

### 9.3 Usage Limits
| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Product limit display | View current plan | Max products shown | ☐ |
| Product limit reached | Add product at limit | Warning/block shown | ☐ |
| Store limit display | View current plan | Max stores shown | ☐ |
| AI usage display | View current plan | AI requests remaining | ☐ |

---

## Integration Test Scenarios

### Cross-Feature Integration

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Shipping at checkout | Configure methods → Checkout | Methods appear, prices apply | ☐ |
| Payment at checkout | Configure methods → Checkout | Methods appear with instructions | ☐ |
| Order notifications | Place order → Check email/WhatsApp | Notifications sent with templates | ☐ |
| Order status webhooks | Change order status | Webhook triggered to endpoint | ☐ |
| Custom domain + SSL | Configure domain → Wait → Access | HTTPS works on custom domain | ☐ |
| Domain + redirect | Enable redirect → Access subdomain | Redirects to custom domain | ☐ |
| WhatsApp widget | Configure widget → View storefront | Widget appears with settings | ☐ |
| Footer links | Configure in settings → View storefront | Links appear in footer | ☐ |
| Social links | Configure in settings → View storefront | Social icons appear | ☐ |
| Store branding | Upload logo/banner → View storefront | Assets display correctly | ☐ |
| SEO settings | Configure meta → View page source | Meta tags present in HTML | ☐ |

### Plan-Gated Features

| Feature | Starter | Grow | Business | Enterprise |
|---------|---------|------|----------|------------|
| Custom domain | ❌ | ✅ | ✅ | ✅ |
| Staff access | ❌ | ✅ | ✅ | ✅ |
| Webhooks | ❌ | ✅ | ✅ | ✅ |
| Page builder | ❌ | ✅ | ✅ | ✅ |
| Price rules | ❌ | ✅ | ✅ | ✅ |
| White label | ❌ | ❌ | ✅ | ✅ |
| API access | ❌ | ❌ | ✅ | ✅ |

---

## Error Handling & Edge Cases

| Test Case | Steps | Expected Result | Status |
|-----------|-------|-----------------|--------|
| Network failure - Save | Disable network → Save | Error toast, data preserved | ☐ |
| Session timeout | Wait for timeout → Save | Redirect to login | ☐ |
| Concurrent edits | Edit in two tabs → Save both | Last save wins, no corruption | ☐ |
| Invalid image upload | Upload .exe as image | Error message, upload rejected | ☐ |
| Large file upload | Upload >10MB file | Error with size limit message | ☐ |
| Invalid URL input | Enter malformed URL | Validation error shown | ☐ |
| Special characters | Enter Unicode in text fields | Characters saved correctly | ☐ |
| Long text fields | Enter very long text | Either truncated or scrollable | ☐ |
| Empty required fields | Clear required field → Save | Validation error shown | ☐ |
| Duplicate values | Create duplicate method names | Either allowed or error shown | ☐ |

---

## Performance Checklist

| Test Case | Expected Result | Status |
|-----------|-----------------|--------|
| Initial load time | Settings page loads <2s | ☐ |
| Save operation time | Save completes <1s | ☐ |
| Image upload time | Upload completes <5s (1MB) | ☐ |
| List rendering | 50+ items render smoothly | ☐ |
| Search responsiveness | Results update as you type | ☐ |
| Tab switching | Instant tab changes | ☐ |

---

## Accessibility Checklist

| Test Case | Expected Result | Status |
|-----------|-----------------|--------|
| Keyboard navigation | All controls accessible via Tab | ☐ |
| Focus indicators | Focused elements clearly visible | ☐ |
| Screen reader labels | All inputs have accessible names | ☐ |
| Color contrast | Text meets WCAG AA contrast | ☐ |
| Error announcements | Errors announced to screen readers | ☐ |
| Form field associations | Labels associated with inputs | ☐ |

---

## Mobile Responsiveness

| Test Case | Expected Result | Status |
|-----------|-----------------|--------|
| Settings tabs (mobile) | Tabs wrap or scroll horizontally | ☐ |
| Form layouts (mobile) | Single column layout on narrow screens | ☐ |
| Dialog sizing (mobile) | Dialogs fit screen width | ☐ |
| Touch targets | Buttons/switches ≥44px tap area | ☐ |
| Scroll behavior | Long forms scroll smoothly | ☐ |

---

## Test Execution Log

| Date | Tester | Environment | Pass/Fail | Notes |
|------|--------|-------------|-----------|-------|
| | | | | |
| | | | | |
| | | | | |
