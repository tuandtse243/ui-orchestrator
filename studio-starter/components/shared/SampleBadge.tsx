import type { ReactNode } from 'react';
import { SITE_LANG } from '@/lib/site';
import styles from './SampleBadge.module.scss';

/** Visible label per site language. Add a language here when a site needs one. */
export const SAMPLE_LABELS = { en: 'Sample', vi: 'Mẫu' } as const;
export type SampleLang = keyof typeof SAMPLE_LABELS;

export interface SampleBadgeProps {
  /** Row id in the project's "Sample values to replace" table (S1, S2 …). Rendered as `data-sample`. */
  id: string;
  /** Label language. Defaults to SITE_LANG (lib/site.ts); SSR-safe, nothing is read from the document. */
  lang?: SampleLang;
  /** The sample value itself (testimonial text, stat number, name, price …). */
  children: ReactNode;
}

/**
 * Marks a placeholder value as sample content: dotted underline on the value plus a small
 * visible "Sample"/"Mẫu" label right after it. Inline, so it works inside headings, stat numbers
 * and quotes. The label is plain text (announced in reading order), never focusable.
 * Remove every SampleBadge once the client supplies the real value.
 */
export function SampleBadge({ id, lang = SITE_LANG, children }: SampleBadgeProps) {
  return (
    <span className={styles.sample} data-sample={id}>
      <span className={styles.value}>{children}</span>{' '}
      <span className={styles.label} lang={lang}>
        {SAMPLE_LABELS[lang]}
      </span>
    </span>
  );
}
