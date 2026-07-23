'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// middleware.ts already redirects unauthenticated requests to /login before this
// page ever renders, so any request reaching here is a signed-in user.
export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard');
  }, [router]);

  return null;
}
