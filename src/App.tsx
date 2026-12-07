/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { PebbleClientEntry } from '@/components/PebbleClientEntry';
import {
  PrivacyPolicyPage,
  TermsOfServicePage,
  AccountDeletePage,
} from '@/components/PublicLegalPages';

export function resolveSpaRouteFromLocation(
  rawPathname: string,
  rawSearch = ''
): '/' | '/privacy' | '/terms' | '/account/delete' {
  if (rawSearch) {
    try {
      const params = new URLSearchParams(rawSearch);
      const redirectedRoute = params.get('p');
      if (
        redirectedRoute === '/privacy' ||
        redirectedRoute === '/terms' ||
        redirectedRoute === '/account/delete'
      ) {
        return redirectedRoute;
      }
    } catch {
      // ignore malformed search string
    }
  }

  const normalized = (rawPathname || '/').replace(/\/+$/, '') || '/';
  if (normalized === '/privacy' || normalized.endsWith('/privacy')) {
    return '/privacy';
  }
  if (normalized === '/terms' || normalized.endsWith('/terms')) {
    return '/terms';
  }
  if (
    normalized === '/account/delete' ||
    normalized.endsWith('/account/delete')
  ) {
    return '/account/delete';
  }
  return '/';
}

function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/';
  return resolveSpaRouteFromLocation(
    window.location.pathname,
    window.location.search
  );
}

export default function App() {
  const [pathname, setPathname] = useState<string>(getCurrentPath);

  useEffect(() => {
    const handlePopState = () => setPathname(getCurrentPath());
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (pathname === '/privacy') {
    return <PrivacyPolicyPage />;
  }
  if (pathname === '/terms') {
    return <TermsOfServicePage />;
  }
  if (pathname === '/account/delete') {
    return <AccountDeletePage />;
  }

  return <PebbleClientEntry />;
}
