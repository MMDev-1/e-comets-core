'use client';

import dynamic from 'next/dynamic';

const MerchantAuth = dynamic(() => import('@/pages/auth/MerchantAuth'), { ssr: false });

export default function MerchantAuthPage() {
  return <MerchantAuth />;
}
