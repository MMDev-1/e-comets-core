# E-COMETS Onboarding System Documentation

## Overview

The onboarding system is designed to guide Lebanese merchants through store setup in **15-20 minutes** with minimal friction. It includes:

- 5-step guided wizard with progress tracking
- Lebanese-first payment and shipping presets
- Product templates by category
- Progress badges for gamification
- Persistent checklist in dashboard

---

## Flow Diagram

```
┌─────────────────┐
│  Plan Selection │ (existing)
└────────┬────────┘
         │
┌────────▼────────┐
│ Account Creation│ (existing)
└────────┬────────┘
         │
┌────────▼────────┐
│  Store Basics   │ Step 1: Name, Logo, Description
│  (~2 min)       │ 🏆 Badge: Store Creator
└────────┬────────┘
         │
┌────────▼────────┐
│ Theme & Branding│ Step 2: Select theme
│  (~2 min)       │ 🏆 Badge: Brand Builder
└────────┬────────┘
         │
┌────────▼────────┐
│  First Product  │ Step 3: Add product (with templates)
│  (~5 min)       │ 🏆 Badge: Product Pioneer
│  [Optional]     │
└────────┬────────┘
         │
┌────────▼────────┐
│ Payment Methods │ Step 4: COD, OMT, Whish, Bank
│  (~2 min)       │ 🏆 Badge: Payment Ready
│  [Optional]     │
└────────┬────────┘
         │
┌────────▼────────┐
│    Shipping     │ Step 5: Zones, flat rate
│  (~2 min)       │ 🏆 Badge: Shipping Pro
│  [Optional]     │
└────────┬────────┘
         │
┌────────▼────────┐
│  🚀 Store Live! │ 🏆 Badge: Launch Ready
│   Dashboard     │
└─────────────────┘
```

---

## Files Structure

```
src/
├── lib/
│   └── onboardingConfig.ts      # Steps, templates, badges, presets
├── hooks/
│   └── useOnboarding.ts         # Progress state management
├── components/dashboard/
│   ├── OnboardingWizard.tsx     # Main 5-step wizard
│   └── OnboardingChecklist.tsx  # Persistent dashboard checklist
```

---

## Lebanese Presets

### Payment Methods
| Method | Type | Popular |
|--------|------|---------|
| Cash on Delivery (COD) | cod | ✅ |
| OMT Money Transfer | bank_transfer | ✅ |
| Whish Money | bank_transfer | ✅ |
| Bank Transfer (Fresh $) | bank_transfer | |

### Shipping Zones
| Zone | Est. Cost (USD) | Delivery |
|------|-----------------|----------|
| Beirut | $3 | 1-2 days |
| Mount Lebanon | $4 | 1-2 days |
| North Lebanon | $5 | 2-3 days |
| South Lebanon | $5 | 2-3 days |
| Bekaa Valley | $5 | 2-3 days |
| Nabatieh | $5 | 2-3 days |
| Akkar | $6 | 3-4 days |
| Baalbek-Hermel | $6 | 3-4 days |

---

## Product Templates

Templates are provided for each theme category:

| Category | Templates |
|----------|-----------|
| Fashion | Summer Dress, Cotton T-Shirt, Denim Jeans |
| Cosmetics | Matte Lipstick, Vitamin C Serum, Eyeshadow Palette |
| Food | Lebanese Honey, Za'atar Mix, Olive Oil |
| Electronics | Wireless Earbuds, Wireless Charger, Power Bank |
| Home | Soy Candle, Linen Cushion |
| Jewelry | Layered Necklace, Pearl Earrings |
| Kids | Wooden Blocks, Dinosaur Pajamas |

---

## Badges System

| Badge | Icon | Trigger |
|-------|------|---------|
| Store Creator | 🏪 | Complete store basics |
| Brand Builder | 🎨 | Select and save theme |
| Product Pioneer | 📦 | Add first product |
| Payment Ready | 💳 | Configure payment methods |
| Shipping Pro | 🚚 | Set up shipping |
| Launch Ready | 🚀 | Complete all required steps |

---

## Success Metrics

### Events to Track
```javascript
// Analytics events (implement in useOnboarding.ts or GA4)
'onboarding_started'        // User enters wizard
'onboarding_step_completed' // Step finished (with step_id)
'onboarding_step_skipped'   // Step skipped (with step_id)
'onboarding_completed'      // All steps done
'onboarding_abandoned'      // Left without finishing
'first_product_added'       // Product created during onboarding
'store_published'           // Store goes live
'first_order_received'      // First order placed
```

### KPIs

| Metric | Target | Description |
|--------|--------|-------------|
| Completion Rate | 80% | Users who complete all required steps |
| Time to Launch | < 20 min | Average time from signup to store live |
| First Product Time | < 10 min | Time to add first product |
| Drop-off Point | — | Most common step where users abandon |
| First Order Rate | — | % of stores receiving order within 7 days |

---

## UI Components

### OnboardingWizard
- Full-screen wizard experience
- Left sidebar with progress tracker (desktop)
- Mobile-responsive with top progress bar
- Badge animation on step completion
- WhatsApp help button always visible

### OnboardingChecklist
- Floating button in dashboard (bottom-right)
- Sheet/drawer with step list
- Shows badges earned
- Video tutorials and WhatsApp support links

### OnboardingMiniProgress
- Compact progress bar for sidebar
- Shows earned badges
- Links to full checklist

---

## Micro-copy Examples

### Progress Messages
- "Great start! Now let's customize your theme." (after Step 1)
- "Looking good! Ready to add your first product?" (after Step 2)
- "Your first product is live! Let's set up payments." (after Step 3)
- "You can now accept orders! One more step..." (after Step 4)
- "🚀 You're all set! Your store is ready to accept orders!" (after Step 5)

### Skip Confirmations
- "Skip for now" button available on optional steps
- No confirmation modal (reduce friction)
- Skipped steps show in checklist for later completion

---

## WhatsApp Integration

- Help button visible throughout wizard
- Links to support number: `+961 70 XXX XXX`
- Can be updated in `onboardingConfig.ts`

---

## Future Enhancements

1. **Video Tips**: 30-second tutorial videos for each step
2. **AI Suggestions**: Generate product descriptions from titles
3. **Photo Upload**: Direct camera integration for product photos
4. **Currency Toggle**: LBP/USD price display
5. **Delivery Partners**: Aramex/Wakilni direct integration
6. **First Order Reward**: Discount code for completing onboarding

---

*Last updated: January 2026*
