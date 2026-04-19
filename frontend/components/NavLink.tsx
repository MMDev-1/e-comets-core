'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { forwardRef } from 'react';
import { cn } from '@/lib/utils';
import type { ComponentPropsWithoutRef } from 'react';
import type { LinkProps } from 'next/link';

// Omit 'href' from Link props so we can make it optional and add 'to' compat
type NavLinkCompatProps = Omit<ComponentPropsWithoutRef<'a'>, 'href'> &
  Omit<LinkProps, 'href'> & {
    href?: string;
    to?: string;
    activeClassName?: string;
    pendingClassName?: string;
    end?: boolean;
    children?: React.ReactNode;
  };

const NavLink = forwardRef<HTMLAnchorElement, NavLinkCompatProps>(
  ({ className, activeClassName, to, href, end, children, ...props }, ref) => {
    const pathname = usePathname() ?? '';
    const target = (href ?? to ?? '/') as string;
    const isActive = end
      ? pathname === target
      : pathname === target || (target !== '/' && pathname.startsWith(target));

    return (
      <Link
        ref={ref}
        href={target}
        className={cn(className, isActive && activeClassName)}
        {...(props as any)}
      >
        {children}
      </Link>
    );
  },
);

NavLink.displayName = 'NavLink';

export { NavLink };
