'use client';

import dynamic from 'next/dynamic';

const AdminAuth = dynamic(() => import('@/pages/auth/AdminAuth'), { ssr: false });

export default function AdminAuthPage() {
  return <AdminAuth />;
}
