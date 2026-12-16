import type { Me } from '@/api/types';

/**
 * Whether to show a feature. Only hides buttons: the CHMS checks every permission again
 * on each request, so this is never a security check.
 */
export function can(me: Me | null, capability: string): boolean {
  return !!me?.capabilities.includes(capability);
}
