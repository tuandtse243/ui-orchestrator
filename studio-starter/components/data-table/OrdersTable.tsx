import type { Order } from '@/lib/fixtures/orders';
import type { AppState } from '@/lib/states';
import { Button } from '@/components/ui/Button';
import styles from './OrdersTable.module.scss';

export interface OrdersTableProps {
  state: AppState;
  orders: Order[];
  error?: { title: string; message: string };
}

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const COLUMNS = ['Order', 'Customer', 'Date', 'Items', 'Total', 'Status'] as const;

/** Sample data table that renders every app state: default, loading, empty, error, many. */
export function OrdersTable({ state, orders, error }: OrdersTableProps) {
  if (state === 'error') {
    return (
      <div className={`${styles.wrap} ${styles.error}`} data-state="error" role="alert">
        <div className={styles.message}>
          <h3>{error?.title ?? 'Something went wrong'}</h3>
          <p>{error?.message ?? 'Please try again.'}</p>
          <Button variant="secondary">Retry</Button>
        </div>
      </div>
    );
  }

  if (state === 'empty') {
    return (
      <div className={styles.wrap} data-state="empty">
        <div className={styles.message}>
          <h3>No orders yet</h3>
          <p>When customers check out, their orders show up here with status and totals.</p>
          <Button variant="primary">Create a test order</Button>
        </div>
      </div>
    );
  }

  const loading = state === 'loading';
  return (
    <div className={styles.wrap} data-state={state} aria-busy={loading || undefined}>
      <div className={styles.scroll} tabIndex={0} role="region" aria-label="Orders table">
        <table className={styles.table}>
          <caption>Recent orders</caption>
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th key={c} scope="col" className={c === 'Items' || c === 'Total' ? styles.num : undefined}>
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: 6 }, (_, i) => (
                  <tr key={i}>
                    {COLUMNS.map((c) => (
                      <td key={c}>
                        <span className={styles.skeleton} aria-hidden="true" />
                      </td>
                    ))}
                  </tr>
                ))
              : orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.id}</td>
                    <td>
                      {o.customer}
                      <br />
                      <span className={styles.muted}>{o.email}</span>
                    </td>
                    <td>{o.date}</td>
                    <td className={styles.num}>{o.items}</td>
                    <td className={styles.num}>{money.format(o.totalCents / 100)}</td>
                    <td>
                      <span className={`${styles.badge} ${styles[o.status]}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
      <div className={styles.footer}>{loading ? 'Loading orders…' : `${orders.length} orders`}</div>
    </div>
  );
}
