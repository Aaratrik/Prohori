'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import NavLink from './NavLink';

export interface MenuItem {
  href: string;
  icon: string;
  label: string;
}

/** Hamburger button and the slide-out menu used on phones. */
export default function MobileMenu({
  items,
  sosLabel,
  sosHref,
}: {
  items: MenuItem[];
  sosLabel: string;
  sosHref: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        className="mobile-menu-btn"
        aria-label="Open Navigation Menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <i className="fa-solid fa-bars"></i>
      </button>

      <div
        className={open ? 'mobile-drawer open' : 'mobile-drawer'}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile Navigation"
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="mobile-drawer-content">
          <div className="drawer-header">
            <div className="brand-title">
              <span>PROHORI</span> <span className="bn-title">প্রহরী</span>
            </div>
            <button className="btn-icon-tool" aria-label="Close Menu" onClick={close}>
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
          <ul className="drawer-nav-list">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="drawer-nav-link" onClick={close}>
                  <i className={`fa-solid ${item.icon}`}></i> <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
            <Link
              href={sosHref}
              className="btn btn-emergency btn-sm"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={close}
            >
              <i className="fa-solid fa-triangle-exclamation"></i> <span>{sosLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
