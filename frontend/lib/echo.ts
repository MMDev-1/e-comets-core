import type Echo from 'laravel-echo';

let echoInstance: Echo | null = null;

/** Returns the Echo instance if initialized, null if SSR or not yet bootstrapped. */
export function getEchoInstance(): Echo | null {
  if (typeof window === 'undefined') return null;
  return echoInstance;
}

/** Called from Providers once laravel-echo is ready. */
export function setEchoInstance(echo: Echo): void {
  echoInstance = echo;
}
