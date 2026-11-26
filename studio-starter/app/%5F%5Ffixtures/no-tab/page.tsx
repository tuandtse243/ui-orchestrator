import { guardQaRoute } from '@/lib/qa-routes';
import { Button } from '@/components/ui/Button';
import { TabBlocker } from './TabBlocker';

// Fixture (serves /__fixtures/no-tab): interactive elements exist but Tab never reaches them.
// Expected: focus-visible FAIL ("none reachable with Tab").
export const dynamic = 'force-dynamic';
export const metadata = { title: 'No-tab fixture · Studio Starter' };

export default function NoTabFixture() {
  guardQaRoute();
  return (
    <main style={{ padding: 'var(--space-5)', display: 'flex', gap: 'var(--space-3)' }}>
      <TabBlocker />
      <h1 style={{ fontSize: 'var(--text-xl)' }}>Keyboard trap</h1>
      <Button variant="primary">Unreachable</Button>
      <a href="/">Also unreachable</a>
    </main>
  );
}
