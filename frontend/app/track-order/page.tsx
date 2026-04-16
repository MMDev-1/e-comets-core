'use client';

import dynamic from 'next/dynamic';

const TrackOrder = dynamic(() => import('@/pages/TrackOrder'), { ssr: false });

export default function TrackOrderPage() {
  return <TrackOrder />;
}
