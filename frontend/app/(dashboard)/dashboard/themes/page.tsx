'use client';

import dynamic from 'next/dynamic';

const ThemeSelector = dynamic(() => import('@/pages/dashboard/ThemeSelector'), { ssr: false });

export default function ThemeSelectorPage() {
  return <ThemeSelector />;
}
