'use client';

import { useEffect } from 'react';

/** Swallows Tab globally — a keyboard trap the focus-visible gate must flag. */
export function TabBlocker() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') e.preventDefault();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);
  return null;
}
