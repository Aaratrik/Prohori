'use client';

import type { CSSProperties, ReactNode } from 'react';
import { useOpenSos } from './SosProvider';

/** Any button that starts the SOS flow. */
export default function SosButton({
  className,
  style,
  children,
  label = 'Emergency Help SOS',
  onOpen,
}: {
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
  label?: string;
  onOpen?: () => void;
}) {
  const open = useOpenSos();
  return (
    <button
      type="button"
      className={className}
      style={style}
      aria-label={label}
      onClick={() => {
        onOpen?.();
        open();
      }}
    >
      {children}
    </button>
  );
}
