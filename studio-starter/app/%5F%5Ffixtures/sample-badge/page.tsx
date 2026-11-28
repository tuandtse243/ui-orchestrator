import { guardQaRoute } from '@/lib/qa-routes';
import { SampleBadge } from '@/components/shared/SampleBadge';
import styles from './sample-badge.module.scss';

// Demo fixture (serves /__fixtures/sample-badge): SampleBadge in a heading, a stat, a testimonial and a narrow card.
// Expected: every gate passes; gates meta.samples lists S1..S6.
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Sample badge · Studio Starter' };

export default function SampleBadgeFixture() {
  guardQaRoute();
  return (
    <main className={styles.main}>
      <h1>
        <SampleBadge id="S1">Cut onboarding from two weeks to three days</SampleBadge>
      </h1>
      <p>Inline label after a sample value; it wraps with the text and never overflows.</p>
      <section aria-label="Stats" className={styles.stats}>
        <div>
          <p className={styles.stat}>
            <SampleBadge id="S2">4.8 / 5</SampleBadge>
          </p>
          <p>Average rating</p>
        </div>
        <div>
          <p className={styles.stat}>
            <SampleBadge id="S3" lang="vi">
              1.200 đơn
            </SampleBadge>
          </p>
          <p>Đơn mỗi tháng</p>
        </div>
      </section>
      <figure className={styles.quote}>
        <blockquote>
          <p>
            <SampleBadge id="S4">&ldquo;We stopped chasing spreadsheets the week we switched.&rdquo;</SampleBadge>
          </p>
        </blockquote>
        <figcaption>
          <SampleBadge id="S5">Linh Tran, Operations Lead</SampleBadge>
        </figcaption>
      </figure>
      <aside className={styles.card}>
        <h2>Narrow card</h2>
        <p>
          Rated <SampleBadge id="S2">4.8 / 5</SampleBadge> by <SampleBadge id="S6">veryveryverylongunbrokensamplevaluethatmustwrap</SampleBadge>.
        </p>
      </aside>
    </main>
  );
}
