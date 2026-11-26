/**
 * Data access layer. Every screen talks to the backend only through these
 * functions. Today they read/write an in-memory mock store; when the real API
 * is ready, replace the bodies with `fetch()` calls and keep the signatures.
 */
import { generateOrders } from "./mock-data";
import { TODAY } from "./dates";
import type { Order, OrderStatus, TimelineEvent } from "./types";

/** Demo scenarios so the list's loading / empty / error states can be reviewed. */
export type Scenario = "default" | "loading" | "empty" | "error";

const LATENCY_MS = 450;
const CURRENT_USER = "You";

let store: Order[] | null = null;
function db(): Order[] {
  if (!store) store = generateOrders();
  return store;
}

function delay<T>(value: T, ms = LATENCY_MS, signal?: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => resolve(value), ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

function nowStamp(): string {
  // Keep mock timestamps on the mock "today", at the real wall-clock time.
  const now = new Date();
  return `${TODAY}T${now.toISOString().slice(11, 19)}Z`;
}

export class ApiError extends Error {
  constructor(message: string, public status = 500) {
    super(message);
  }
}

export async function listOrders(opts: { scenario?: Scenario; signal?: AbortSignal } = {}): Promise<Order[]> {
  const scenario = opts.scenario ?? "default";
  if (scenario === "loading") return new Promise<Order[]>(() => {}); // never resolves
  if (scenario === "error") {
    await delay(null, LATENCY_MS, opts.signal);
    throw new ApiError("GET /api/orders failed: 503 Service Unavailable", 503);
  }
  if (scenario === "empty") return delay([], LATENCY_MS, opts.signal);
  return delay(db().slice(), LATENCY_MS, opts.signal);
}

export async function getOrder(id: string, signal?: AbortSignal): Promise<Order | null> {
  return delay(db().find((o) => o.id === id) ?? null, LATENCY_MS - 150, signal);
}

function patch(ids: string[], fn: (o: Order) => Order): Order[] {
  const set = new Set(ids);
  const changed: Order[] = [];
  store = db().map((o) => {
    if (!set.has(o.id)) return o;
    const next = fn(o);
    changed.push(next);
    return next;
  });
  return changed;
}

export async function updateOrderStatus(ids: string[], status: OrderStatus): Promise<Order[]> {
  const ev: TimelineEvent = {
    kind: "status",
    label: status === "New" ? "Moved back to New" : status,
    at: nowStamp(),
    by: CURRENT_USER,
  };
  const changed = patch(ids, (o) => (o.status === status ? o : { ...o, status, timeline: [...o.timeline, ev] }));
  return delay(changed, 250);
}

export async function markOrderPaid(id: string): Promise<Order | null> {
  const ev: TimelineEvent = { kind: "payment", label: "Marked as paid", at: nowStamp(), by: CURRENT_USER };
  const [changed] = patch([id], (o) => ({ ...o, payment: "Paid", timeline: [...o.timeline, ev] }));
  return delay(changed ?? null, 250);
}
