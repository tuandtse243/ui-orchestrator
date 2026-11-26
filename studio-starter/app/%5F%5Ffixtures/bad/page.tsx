import styles from './bad.module.scss';

// Deliberately broken fixture for qa/gates.ts self-tests (serves /__fixtures/bad).
// Expected: contrast FAIL (low-contrast text), overflow FAIL (600px element at 375px),
// reduced-motion FAIL (decorative infinite animation that overrides the reduced-motion reset).
export const metadata = { title: 'Broken fixture · Studio Starter' };

export default function BadFixture() {
  return (
    <main className={styles.main}>
      <h1>Broken fixture</h1>
      <p className={styles.lowContrast} data-testid="low-contrast">
        This paragraph is light grey on a slightly lighter grey background.
      </p>
      <div className={styles.tooWide} data-testid="too-wide">
        I am 600px wide and overflow a 375px viewport.
      </div>
      <div className={styles.spinner} aria-hidden="true" data-testid="decorative-motion" />
    </main>
  );
}
