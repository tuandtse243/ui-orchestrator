import { notFound } from 'next/navigation';

/**
 * QA-only routes (/__states, /__fixtures/*) are always on in `next dev`, and in production only
 * when the server runs with STUDIO_QA_ROUTES=1 (`npm run start:qa`). Pages using this must be
 * dynamic so the flag is read at request time, not at build time.
 */
export function qaRoutesEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.STUDIO_QA_ROUTES === '1';
}

export function guardQaRoute(): void {
  if (!qaRoutesEnabled()) notFound();
}
