'use client';

import dynamic from 'next/dynamic';

const InstagramLanding = dynamic(() => import('@/pages/InstagramLanding'), { ssr: false });

export default function InstagramLandingPage() {
  return <InstagramLanding />;
}
