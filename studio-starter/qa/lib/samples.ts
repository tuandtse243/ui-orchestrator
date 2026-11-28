/** Sample-value ids: `data-sample="S1"` elements on a page (see design-content / SampleBadge). Page-side, no pass/fail meaning. */
import type { Page } from 'playwright';

/** Sorted distinct `data-sample` attribute values present in the DOM (an empty attribute is reported as ""). */
export async function collectSampleIds(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...new Set(Array.from(document.querySelectorAll('[data-sample]')).map((e) => (e.getAttribute('data-sample') ?? '').trim()))].sort(),
  );
}
