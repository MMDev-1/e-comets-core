'use client';

import dynamic from 'next/dynamic';

const TrackOrderStorefront = dynamic(() => import('@/pages/storefront/TrackOrderStorefront'), { ssr: false });

export default function TrackOrderByNumberPage() {
  return <TrackOrderStorefront />;
}
