'use client';

import dynamic from 'next/dynamic';

const PageBuilder = dynamic(() => import('@/pages/PageBuilder'), { ssr: false });

export default function PageBuilderPage() {
  return <PageBuilder />;
}
