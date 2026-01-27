// Checkout Rate Limiter - Prevents spam orders
// Uses localStorage for client-side rate limiting and fingerprinting

interface RateLimitEntry {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
}

const RATE_LIMIT_KEY = 'checkout_rate_limit';
const MAX_ORDERS_PER_HOUR = 5;
const MAX_ORDERS_PER_DAY = 15;
const HOUR_IN_MS = 60 * 60 * 1000;
const DAY_IN_MS = 24 * HOUR_IN_MS;

// Generate a simple device fingerprint
function getDeviceFingerprint(): string {
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
  ];
  
  // Simple hash function
  const str = components.join('|');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

function getRateLimitData(): Record<string, RateLimitEntry> {
  try {
    const data = localStorage.getItem(RATE_LIMIT_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
}

function setRateLimitData(data: Record<string, RateLimitEntry>): void {
  try {
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage errors
  }
}

function cleanupOldEntries(data: Record<string, RateLimitEntry>): Record<string, RateLimitEntry> {
  const now = Date.now();
  const cleaned: Record<string, RateLimitEntry> = {};
  
  for (const [key, entry] of Object.entries(data)) {
    // Keep entries from the last 24 hours
    if (now - entry.lastAttempt < DAY_IN_MS) {
      cleaned[key] = entry;
    }
  }
  
  return cleaned;
}

export interface RateLimitResult {
  allowed: boolean;
  reason?: string;
  remainingAttempts?: number;
  resetIn?: number; // milliseconds until reset
}

export function checkRateLimit(storeId: string): RateLimitResult {
  const fingerprint = getDeviceFingerprint();
  const key = `${storeId}_${fingerprint}`;
  const now = Date.now();
  
  let data = getRateLimitData();
  data = cleanupOldEntries(data);
  
  const entry = data[key];
  
  if (!entry) {
    // First attempt, allow it
    return { allowed: true, remainingAttempts: MAX_ORDERS_PER_HOUR - 1 };
  }
  
  // Count orders in the last hour
  const hourAgo = now - HOUR_IN_MS;
  const dayAgo = now - DAY_IN_MS;
  
  // Check hourly limit
  if (entry.firstAttempt > hourAgo && entry.count >= MAX_ORDERS_PER_HOUR) {
    const resetIn = entry.firstAttempt + HOUR_IN_MS - now;
    return {
      allowed: false,
      reason: `Too many orders. Please wait ${Math.ceil(resetIn / 60000)} minutes before trying again.`,
      remainingAttempts: 0,
      resetIn,
    };
  }
  
  // Check daily limit
  if (entry.firstAttempt > dayAgo && entry.count >= MAX_ORDERS_PER_DAY) {
    const resetIn = entry.firstAttempt + DAY_IN_MS - now;
    return {
      allowed: false,
      reason: `Daily order limit reached. Please try again tomorrow.`,
      remainingAttempts: 0,
      resetIn,
    };
  }
  
  // Reset counter if the hour window has passed
  if (entry.firstAttempt <= hourAgo) {
    return { allowed: true, remainingAttempts: MAX_ORDERS_PER_HOUR - 1 };
  }
  
  const remaining = MAX_ORDERS_PER_HOUR - entry.count - 1;
  return { allowed: true, remainingAttempts: Math.max(0, remaining) };
}

export function recordCheckoutAttempt(storeId: string): void {
  const fingerprint = getDeviceFingerprint();
  const key = `${storeId}_${fingerprint}`;
  const now = Date.now();
  
  let data = getRateLimitData();
  data = cleanupOldEntries(data);
  
  const entry = data[key];
  const hourAgo = now - HOUR_IN_MS;
  
  if (!entry || entry.firstAttempt <= hourAgo) {
    // Start fresh counter
    data[key] = {
      count: 1,
      firstAttempt: now,
      lastAttempt: now,
    };
  } else {
    // Increment existing counter
    data[key] = {
      ...entry,
      count: entry.count + 1,
      lastAttempt: now,
    };
  }
  
  setRateLimitData(data);
}

// For testing/admin purposes
export function resetRateLimit(storeId?: string): void {
  if (storeId) {
    const fingerprint = getDeviceFingerprint();
    const key = `${storeId}_${fingerprint}`;
    const data = getRateLimitData();
    delete data[key];
    setRateLimitData(data);
  } else {
    localStorage.removeItem(RATE_LIMIT_KEY);
  }
}
