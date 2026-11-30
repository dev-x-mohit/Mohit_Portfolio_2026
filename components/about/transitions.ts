'use client';

import type { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { triggerRealityBreakNavigation } from '@/components/transitions/RealityBreakProvider';

/**
 * Navigates between routes using the Reality Breaks transition controller,
 * falling back to standard router.push if the provider is not mounted.
 */
export function navigateWithTransition(
  router: AppRouterInstance,
  href: string
): void {
  if (triggerRealityBreakNavigation(href)) {
    return;
  }
  router.push(href);
}
