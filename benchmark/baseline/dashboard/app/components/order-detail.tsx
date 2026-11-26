"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getOrder, markOrderPaid, updateOrderStatus } from "@/lib/api";
import { TODAY, diffDays, fmtDate, fmtDateLong, fmtDateTime, fmtUSD } from "@/lib/dates";
import { ORDER_STATUSES, nextStatus, orderItemCount, orderTotal, type Order, type OrderStatus } from "@/lib/types";
import { PaymentBadge, StatusBadge } from "./badges";

export function OrderDetail({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null | undefined>(undefined); // undefined = loading
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [statusChoice, setStatusChoice] = useState<OrderStatus | "">("");
  const [busy, setBusy] = useState<null | "status" | "paid">(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setOrder(undefined);
    setError(null);
    getOrder(id, ctrl.signal)
      .then(setOrder)
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Unknown error");
      });
    return () => ctrl.abort();
  }, [id, attempt]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const setStatus = async (s: OrderStatus) => {
    if (!order) return;
    setBusy("status");
    try {
      const [updated] = await updateOrderStatus([order.id], s);
      if (updated) setOrder(updated);
      setToast(`Status changed to ${s}`);
      setStatusChoice("");
    } catch {
      setToast("Couldn’t change status. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const markPaid = async () => {
    if (!order) return;
    setBusy("paid");
    try {
      const updated = await markOrderPaid(order.id);
      if (updated) setOrder(updated);
      setToast("Marked as paid");
    } catch {
      setToast("Couldn’t mark as paid. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const back = (
    <Link href="/orders" className="backlink">
      <span aria-hidden="true">←</span> All orders
    </Link>
  );

  if (error) {
    return (
      <div className="page">
        {back}
        <div className="state-panel" role="alert">
          <h1 className="state-title">Couldn’t load this order</h1>
          <p className="state-text">The order service didn’t respond.</p>
          <code className="state-code">{error}</code>
          <div className="state-actions">
            <button type="button" className="btn btn-primary" onClick={() => setAttempt((a) => a + 1)}>Retry</button>
          </div>
        </div>
      </div>
    );
  }

  if (order === null) {
    return (
      <div className="page">
        {back}
        <div className="state-panel">
          <h1 className="state-title">Order #{id} not found</h1>
          <p className="state-text">It may have been deleted, or the number is wrong.</p>
          <div className="state-actions">
            <Link href="/orders" className="btn btn-primary">Back to orders</Link>
          </div>
        </div>
      </div>
    );
  }

  if (order === undefined) {
    return (
      <div className="page" aria-busy="true">
        {back}
        <div className="detail-head">
          <span className="sk" style={{ width: 180, height: 26 }} />
        </div>
        <div className="detail-grid">
          <div className="detail-main">
            <section className="card"><span className="sk" style={{ width: "40%" }} /><div className="sk-block" /></section>
          </div>
          <aside className="detail-side">
            <section className="card"><span className="sk" style={{ width: "60%" }} /><div className="sk-block sk-block-sm" /></section>
            <section className="card"><span className="sk" style={{ width: "50%" }} /><div className="sk-block sk-block-sm" /></section>
          </aside>
        </div>
        <span className="sr-only" role="status">Loading order…</span>
      </div>
    );
  }

  const total = orderTotal(order);
  const bags = orderItemCount(order);
  const next = nextStatus(order.status);
  const dd = diffDays(order.deliveryDate, TODAY);
  const deliveryHint = dd === 0 ? "Today" : dd === 1 ? "Tomorrow" : dd < 0 ? `${-dd} days ago` : `In ${dd} days`;
  const totalWeightLb = order.items.reduce((s, li) => s + li.quantity * (li.bagSize === "12 oz" ? 0.75 : li.bagSize === "2 lb" ? 2 : 5), 0);

  return (
    <div className="page page-detail">
      <div className="no-print">
        {back}

        <div className="detail-head">
          <div className="detail-title">
            <h1 className="page-title">
              Order <span className="mono">{order.number}</span>
            </h1>
            <StatusBadge status={order.status} />
            <PaymentBadge payment={order.payment} />
          </div>
          <p className="page-sub">
            {order.customer.name} <span className="sep">·</span> placed {fmtDate(order.orderDate)} via {order.channel}
            <span className="sep">·</span> {bags} bags <span className="sep">·</span> <strong>{fmtUSD(total)}</strong>
          </p>
        </div>

        <div className="actionbar" role="toolbar" aria-label="Order actions">
          {next && order.status !== "Cancelled" && (
            <button type="button" className="btn btn-primary" disabled={busy !== null} onClick={() => setStatus(next)}>
              {busy === "status" ? "Saving…" : `Mark as ${next}`}
            </button>
          )}
          <div className="inline-form">
            <label htmlFor="status-select" className="sr-only">Change status</label>
            <select id="status-select" value={statusChoice} onChange={(e) => setStatusChoice(e.target.value as OrderStatus)}>
              <option value="">Change status…</option>
              {ORDER_STATUSES.filter((s) => s !== order.status).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="button" className="btn" disabled={!statusChoice || busy !== null} onClick={() => statusChoice && setStatus(statusChoice)}>
              Update
            </button>
          </div>
          <button type="button" className="btn" disabled={order.payment === "Paid" || busy !== null} onClick={markPaid}>
            {order.payment === "Paid" ? "✓ Paid" : busy === "paid" ? "Saving…" : "Mark paid"}
          </button>
          <button type="button" className="btn" onClick={() => window.print()}>
            <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true">
              <path d="M5 8V3h10v5M5 14H3V8h14v6h-2M6 11h8v6H6z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            Print packing slip
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-main">
            <section className="card" aria-labelledby="items-h">
              <div className="card-head">
                <h2 id="items-h" className="card-title">Line items</h2>
                <span className="card-meta">{order.items.length} lines · {bags} bags · {totalWeightLb.toFixed(1)} lb</span>
              </div>
              <div className="table-scroll">
                <table className="itable">
                  <thead>
                    <tr>
                      <th scope="col">Coffee</th>
                      <th scope="col">Roast</th>
                      <th scope="col">Bag</th>
                      <th scope="col" className="num">Qty</th>
                      <th scope="col" className="num">Price</th>
                      <th scope="col" className="num">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.items.map((li) => (
                      <tr key={li.sku}>
                        <td>
                          <span className="cust-name">{li.coffee}</span>
                          <span className="cust-meta">{li.origin} · <span className="mono">{li.sku}</span></span>
                          <span className="li-mobile">
                            <span className={`roast roast-${li.roast.toLowerCase()}`}>{li.roast}</span> {li.bagSize} × {li.quantity} @ {fmtUSD(li.unitPrice)}
                          </span>
                        </td>
                        <td><span className={`roast roast-${li.roast.toLowerCase()}`}>{li.roast}</span></td>
                        <td>{li.bagSize}</td>
                        <td className="num">{li.quantity}</td>
                        <td className="num muted">{fmtUSD(li.unitPrice)}</td>
                        <td className="num">{fmtUSD(li.unitPrice * li.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row" colSpan={3}>Total</th>
                      <td className="num">{bags}</td>
                      <td />
                      <td className="num"><strong>{fmtUSD(total)}</strong></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section className="card" aria-labelledby="notes-h">
              <div className="card-head">
                <h2 id="notes-h" className="card-title">Order notes</h2>
              </div>
              {order.notes ? <p className="notes">{order.notes}</p> : <p className="muted">No notes on this order.</p>}
            </section>
          </div>

          <aside className="detail-side">
            <section className="card" aria-labelledby="delivery-h">
              <div className="card-head">
                <h2 id="delivery-h" className="card-title">Delivery</h2>
                <span className={`card-meta${dd === 0 ? " is-today" : ""}`}>{deliveryHint}</span>
              </div>
              <dl className="kv">
                <div><dt>Date</dt><dd>{fmtDateLong(order.deliveryDate)}</dd></div>
                <div><dt>Window</dt><dd className="mono">{order.deliveryWindow}</dd></div>
                <div><dt>Route</dt><dd>{order.route}</dd></div>
                <div>
                  <dt>Address</dt>
                  <dd>
                    <address>
                      {order.address.line1}
                      {order.address.line2 && <><br />{order.address.line2}</>}
                      <br />
                      {order.address.city}, {order.address.state} {order.address.zip}
                    </address>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="card" aria-labelledby="cust-h">
              <div className="card-head">
                <h2 id="cust-h" className="card-title">Customer</h2>
                <span className="card-meta mono">{order.customer.id}</span>
              </div>
              <dl className="kv">
                <div><dt>Name</dt><dd><strong>{order.customer.name}</strong> <span className="muted">({order.customer.type})</span></dd></div>
                <div><dt>Contact</dt><dd>{order.customer.contact}</dd></div>
                <div><dt>Phone</dt><dd><a href={`tel:${order.customer.phone.replace(/[^\d]/g, "")}`}>{order.customer.phone}</a></dd></div>
                <div><dt>Email</dt><dd><a href={`mailto:${order.customer.email}`}>{order.customer.email}</a></dd></div>
                <div><dt>Terms</dt><dd>{order.customer.terms}</dd></div>
              </dl>
            </section>

            <section className="card" aria-labelledby="tl-h">
              <div className="card-head">
                <h2 id="tl-h" className="card-title">Timeline</h2>
              </div>
              <ol className="timeline">
                {[...order.timeline].reverse().map((ev, i) => (
                  <li key={i} className={`tl-${ev.kind}${i === 0 ? " tl-latest" : ""}`}>
                    <span className="tl-dot" aria-hidden="true" />
                    <div>
                      <span className="tl-label">{ev.label}</span>
                      <span className="tl-meta">
                        <time dateTime={ev.at}>{fmtDateTime(ev.at)}</time> · {ev.by}
                      </span>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </aside>
        </div>
      </div>

      {/* Packing slip — only visible when printing */}
      <div className="packing-slip" aria-hidden="true">
        <div className="ps-head">
          <div>
            <div className="ps-brand">Roastery Ops — Packing slip</div>
            <div className="ps-num">Order {order.number}</div>
          </div>
          <div className="ps-right">
            <div>Deliver: {fmtDateLong(order.deliveryDate)}</div>
            <div>Window: {order.deliveryWindow}</div>
            <div>Route: {order.route}</div>
          </div>
        </div>
        <div className="ps-ship">
          <strong>Ship to</strong>
          <div>{order.customer.name}</div>
          <div>Attn: {order.customer.contact} · {order.customer.phone}</div>
          <div>{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ""}</div>
          <div>{order.address.city}, {order.address.state} {order.address.zip}</div>
        </div>
        <table className="ps-table">
          <thead>
            <tr><th>✓</th><th>SKU</th><th>Coffee</th><th>Roast</th><th>Bag</th><th>Qty</th></tr>
          </thead>
          <tbody>
            {order.items.map((li) => (
              <tr key={li.sku}>
                <td className="ps-check">☐</td>
                <td>{li.sku}</td>
                <td>{li.coffee}</td>
                <td>{li.roast}</td>
                <td>{li.bagSize}</td>
                <td>{li.quantity}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr><td colSpan={5}>Total bags</td><td>{bags}</td></tr>
          </tfoot>
        </table>
        {order.notes && (
          <div className="ps-notes"><strong>Notes:</strong> {order.notes}</div>
        )}
        <div className="ps-sign">
          <span>Packed by ____________</span>
          <span>Checked by ____________</span>
        </div>
      </div>

      <div className="toast-region no-print" aria-live="polite">
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
