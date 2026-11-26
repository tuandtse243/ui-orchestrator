import { guardQaRoute } from '@/lib/qa-routes';
import { MotionBits } from './MotionBits';
import styles from './bad.module.scss';

// Deliberately broken fixture for qa/gates.ts self-tests (serves /__fixtures/bad).
// Expected FAIL: contrast (low-contrast text + ~3.1:1 text on a gradient), overflow (600px element at 375px),
// focus-visible (focus ring ~1.1:1 vs background), reduced-motion (CSS + rAF motion, text stuck at opacity 0).
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Broken fixture · Studio Starter' };

export default function BadFixture() {
  guardQaRoute();
  return (
    <main className={styles.main}>
      <h1>Broken fixture</h1>
      <p className={styles.lowContrast} data-testid="low-contrast">
        This paragraph is light grey on a slightly lighter grey background.
      </p>
      <button type="button" className={styles.gradientButton} data-testid="gradient-button">
        White text on a grey gradient
      </button>
      <button type="button" className={styles.weakFocus} data-testid="weak-focus">
        Barely visible focus ring
      </button>
      <div className={styles.tooWide} data-testid="too-wide">
        I am 600px wide and overflow a 375px viewport.
      </div>
      <p className={styles.neverRevealed} data-testid="never-revealed">
        Reveal-on-scroll text that never becomes visible.
      </p>
      <div className={styles.spinner} aria-hidden="true" data-testid="decorative-motion" />
      <MotionBits />
    </main>
  );
}
