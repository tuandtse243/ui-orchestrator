import Link from 'next/link';
import { OrdersTable } from '@/components/data-table/OrdersTable';
import { ORDERS_DEFAULT, ORDERS_ERROR, ORDERS_MANY } from '@/lib/fixtures/orders';
import { APP_STATES, parseState } from '@/lib/states';
import { guardQaRoute } from '@/lib/qa-routes';
import styles from './states.module.scss';

// Folder is named %5F%5Fstates because Next.js treats `_folders` as private; this serves /__states.
// QA-only: 404 in production unless STUDIO_QA_ROUTES=1 (npm run start:qa).
export const dynamic = 'force-dynamic';
export const metadata = { title: 'App states · Studio Starter' };

export default async function StatesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  guardQaRoute();
  const state = parseState((await searchParams).state);
  const orders = state === 'many' ? ORDERS_MANY : ORDERS_DEFAULT;

  return (
    <main className={styles.main} data-app-state={state}>
      <header data-section="header">
        <h1>App states</h1>
        <p>
          Open any state with <code>?state=</code>. Current: <strong data-testid="current-state">{state}</strong>
        </p>
        <nav aria-label="States">
          <ul>
            {APP_STATES.map((s) => (
              <li key={s}>
                <Link href={`/__states?state=${s}`} aria-current={s === state ? 'page' : undefined}>
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>
      <section data-section="orders-table" aria-label="Orders">
        <OrdersTable state={state} orders={orders} error={ORDERS_ERROR} />
      </section>
    </main>
  );
}
