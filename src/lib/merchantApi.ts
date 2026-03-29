import { toast } from 'sonner';
import { formatLaravelError } from '@/lib/laravelApi';

export * from '@/lib/merchantLaravelCatalog';
export * from '@/lib/merchantLaravelOperations';

/**
 * Run a merchant API call and surface failures with Sonner. Returns the result or `undefined` on error.
 */
export async function withMerchantToast<T>(
  operation: () => Promise<T>,
  messages?: { success?: string; errorPrefix?: string },
): Promise<T | undefined> {
  try {
    const result = await operation();
    if (messages?.success) {
      toast.success(messages.success);
    }
    return result;
  } catch (err) {
    const msg = formatLaravelError(err);
    toast.error(messages?.errorPrefix ? `${messages.errorPrefix}: ${msg}` : msg);
    return undefined;
  }
}
