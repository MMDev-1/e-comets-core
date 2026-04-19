import dynamic from 'next/dynamic';

// Client-side only: landing page uses browser APIs and framer-motion
const Index = dynamic(() => import('@/pages/Index'), { ssr: false });

export default function HomePage() {
  return <Index />;
}
