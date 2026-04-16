'use client';

import dynamic from 'next/dynamic';

// Lazy-load the heavy landing page to keep initial bundle small
const Index = dynamic(() => import('@/pages/Index'), { ssr: false });

export default function HomePage() {
  return <Index />;
}
