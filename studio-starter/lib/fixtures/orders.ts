/** Deterministic fake orders for the sample data table. */
export type OrderStatus = 'paid' | 'pending' | 'refunded' | 'failed';

export interface Order {
  id: string;
  customer: string;
  email: string;
  date: string; // ISO date
  items: number;
  totalCents: number;
  status: OrderStatus;
}

const FIRST = ['Linh', 'Minh', 'Ava', 'Noah', 'Mai', 'Lucas', 'Hana', 'Theo', 'Sofia', 'Quang', 'Ines', 'Kai'];
const LAST = ['Nguyen', 'Tran', 'Okafor', 'Silva', 'Le', 'Moreau', 'Sato', 'Pham', 'Rossi', 'Kim'];
const STATUSES: OrderStatus[] = ['paid', 'paid', 'paid', 'pending', 'refunded', 'failed'];

/** Small seeded PRNG (mulberry32) so screenshots are stable run to run. */
function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeOrders(count: number, seed = 42): Order[] {
  const r = rng(seed);
  const start = Date.UTC(2026, 9, 1);
  return Array.from({ length: count }, (_, i) => {
    const first = FIRST[Math.floor(r() * FIRST.length)];
    const last = LAST[Math.floor(r() * LAST.length)];
    return {
      id: `ORD-${String(10240 + i * 7).padStart(6, '0')}`,
      customer: `${first} ${last}`,
      email: `${first}.${last}@example.com`.toLowerCase(),
      date: new Date(start + Math.floor(r() * 50) * 86_400_000).toISOString().slice(0, 10),
      items: 1 + Math.floor(r() * 6),
      totalCents: 1500 + Math.floor(r() * 48000),
      status: STATUSES[Math.floor(r() * STATUSES.length)],
    };
  });
}

export const ORDERS_DEFAULT = makeOrders(8);
export const ORDERS_MANY = makeOrders(120, 7);
export const ORDERS_ERROR = { title: 'Orders could not be loaded', message: 'The order service returned 503. Your data is safe — try again in a moment.' };
