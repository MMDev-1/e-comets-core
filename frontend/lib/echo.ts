// eslint-disable-next-line @typescript-eslint/no-explicit-any
type EchoInstance = any;

let echoInstance: EchoInstance | null = null;

/** Returns the Echo instance if initialized, null if SSR or not yet bootstrapped. */
export function getEchoInstance(): EchoInstance | null {
  if (typeof window === 'undefined') return null;
  return echoInstance;
}

/** Called from Providers once laravel-echo is ready. */
export function setEchoInstance(echo: EchoInstance): void {
  echoInstance = echo;
}
