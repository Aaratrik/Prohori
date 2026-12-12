'use client';

import { useEffect, useState } from 'react';
import NavLink from './NavLink';
import SosButton from './sos/SosButton';

export interface MenuItem {
  href: string;
  label: string;
}

/** "Menu" button and the panel listing every section. */
export default function MobileMenu({ items, labels }: { items: MenuItem[]; labels: { menu: string; close: string; sos: string } }) {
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
      <button className="menu-btn" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
        <i className="fa-solid fa-bars" aria-hidden="true"></i>
        <span className="menu-label">{labels.menu}</span>
      </button>

      <div
        className={open ? 'mobile-drawer open' : 'mobile-drawer'}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        onClick={(e) => e.target === e.currentTarget && close()}
      >
        <div className="mobile-drawer-content">
          <div className="drawer-header">
            <strong>{labels.menu}</strong>
            <button className="btn-icon-tool" aria-label={labels.close} onClick={close}>
              <i className="fa-solid fa-xmark" aria-hidden="true"></i>
            </button>
          </div>
          <ul className="drawer-nav-list">
            {items.map((item) => (
              <li key={item.href}>
                <NavLink href={item.href} className="drawer-nav-link" onClick={close}>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem' }}>
            <SosButton className="btn btn-emergency" style={{ width: '100%' }} onOpen={close}>
              {labels.sos}
            </SosButton>
          </div>
        </div>
      </div>
    </>
  );
}
