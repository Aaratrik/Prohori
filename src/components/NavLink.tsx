'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

/** A link that gets the `active` class when its page is open. */
export default function NavLink({
  href,
  className,
  children,
  onClick,
}: {
  href: string;
  className: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isHome = /^\/(bn|en)$/.test(href);
  const active = pathname === href || pathname === href + '/' || (!isHome && pathname.startsWith(href + '/'));
  return (
    <Link
      href={href}
      className={active ? `${className} active` : className}
      aria-current={active ? 'page' : undefined}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}
