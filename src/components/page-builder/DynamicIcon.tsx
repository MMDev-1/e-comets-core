// Dynamic Icon Component
// Renders Lucide icons dynamically by name

import React, { lazy, Suspense } from 'react';
import { LucideProps, icons } from 'lucide-react';

interface DynamicIconProps extends Omit<LucideProps, 'ref'> {
  name: string;
}

export function DynamicIcon({ name, ...props }: DynamicIconProps) {
  // Convert name to PascalCase for icon lookup
  const iconName = name
    .split('-')
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('') as keyof typeof icons;

  const Icon = icons[iconName];

  if (!Icon) {
    // Fallback to Box icon if not found
    const FallbackIcon = icons['Box'];
    return <FallbackIcon {...props} />;
  }

  return <Icon {...props} />;
}

export default DynamicIcon;
