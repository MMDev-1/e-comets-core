'use client';

import dynamic from 'next/dynamic';

const SelectPlan = dynamic(() => import('@/pages/SelectPlan'), { ssr: false });

export default function SelectPlanPage() {
  return <SelectPlan />;
}
