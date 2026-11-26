import Link from 'next/link';
import { Button } from '@/components/ui';
import { PrimitivesDemo } from '@/components/kit/PrimitivesDemo';
import { OrdersTable } from '@/components/data-table/OrdersTable';
import { ORDERS_DEFAULT } from '@/lib/fixtures/orders';
import styles from './page.module.scss';

const SCALE = ['4xl', '3xl', '2xl', 'xl', 'lg', 'base', 'sm', 'xs'] as const;
const COLORS = [
  'bg', 'surface', 'surface-raised', 'text', 'text-muted', 'border',
  'accent', 'accent-hover', 'focus', 'danger', 'success', 'warning',
] as const;
const RADII = ['sm', 'md', 'lg', 'full'] as const;

export default function KitPage() {
  return (
    <main className={styles.main}>
      <header className={styles.hero} data-section="hero">
        <p className={styles.eyebrow}>studio-starter · kit</p>
        <h1>Tokens in, interface out.</h1>
        <p className={styles.lede}>
          Every color, type size, space, radius and motion on this page comes from one token file. Swap
          the file and the whole kit follows.
        </p>
        <div className={styles.actions}>
          <Button variant="primary" data-shoot="hero-cta" data-primary-cta>Start a project</Button>
          <Link href="/__states?state=default">View app states</Link>
        </div>
      </header>

      <section className={styles.section} data-section="primitives" aria-labelledby="primitives-h">
        <h2 id="primitives-h">Primitives</h2>
        <p>Radix behavior, token styling. Try them with the keyboard: Tab, arrows, Enter, Escape.</p>
        <PrimitivesDemo />
      </section>

      <section className={styles.section} data-section="tokens" aria-labelledby="tokens-h">
        <h2 id="tokens-h">Tokens</h2>
        <p>Type scale, palette and radius straight from <code>styles/tokens/tokens.css</code>.</p>
        <ul className={`${styles.list} ${styles.scale}`}>
          {SCALE.map((s) => (
            <li key={s}>
              <code>{s}</code>
              <span style={{ fontSize: `var(--text-${s})`, lineHeight: 'var(--leading-tight)' }}>
                Quiet confidence
              </span>
            </li>
          ))}
        </ul>
        <ul className={`${styles.list} ${styles.swatches}`}>
          {COLORS.map((c) => (
            <li key={c}>
              <span style={{ background: `var(--color-${c})` }} />
              <code>--color-{c}</code>
            </li>
          ))}
        </ul>
        <ul className={`${styles.list} ${styles.shapes}`}>
          {RADII.map((r) => (
            <li key={r} style={{ borderRadius: `var(--radius-${r})` }}>
              radius-{r}
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.section} data-section="table" aria-labelledby="table-h">
        <h2 id="table-h">Data table</h2>
        <p>
          Same component in every app state — open <Link href="/__states?state=empty">empty</Link> or{' '}
          <Link href="/__states?state=error">error</Link>.
        </p>
        <OrdersTable state="default" orders={ORDERS_DEFAULT.slice(0, 5)} />
      </section>
    </main>
  );
}
