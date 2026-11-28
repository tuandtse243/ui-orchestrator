'use client';

import { useEffect, useRef } from 'react';
import styles from './bad.module.scss';

/** JS-driven motion that ignores prefers-reduced-motion (what the reduced-motion gate must catch). */
export function MotionBits() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0;
    const tick = (t: number) => {
      if (ref.current) ref.current.style.transform = `translateX(${Math.round(Math.sin(t / 300) * 40)}px)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <div ref={ref} className={styles.rafBox} aria-hidden="true" data-testid="raf-motion" />;
}
