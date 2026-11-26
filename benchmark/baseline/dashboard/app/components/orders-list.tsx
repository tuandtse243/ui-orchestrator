"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listOrders, updateOrderStatus, type Scenario } from "@/lib/api";
import { TODAY, addDays, diffDays, fmtDate, fmtRelativeDay, fmtUSD } from "@/lib/dates";
import {
  ORDER_STATUSES,
  PAYMENT_STATUSES,
  orderItemCount,
  orderTotal,
  type Order,
  type OrderStatus,
  type PaymentStatus,
} from "@/lib/types";
import { PaymentBadge, StatusBadge } from "./badges";

type SortKey = "number" | "customer" | "orderDate" | "deliveryDate" | "items" | "total" | "status" | "payment";
type SortDir = "asc" | "desc";
type DeliveryFilter = "any" | "today" | "tomorrow" | "next7" | "past" | "custom";

interface ViewState {
  q: string;
  status: OrderStatus | "all";
  payment: PaymentStatus | "any";
  delivery: DeliveryFilter;
  from: string;
  to: string;
  sort: SortKey;
  dir: SortDir;
  pageSize: number;
  page: number;
}

const DEFAULT_VIEW: ViewState = {
  q: "",
  status: "all",
  payment: "any",
  delivery: "any",
  from: "",
  to: "",
  sort: "number",
  dir: "desc",
  pageSize: 50,
  page: 0,
};

// Remember the view for the session so going back from an order keeps filters.
let rememberedView: ViewState = DEFAULT_VIEW;

const STATUS_ORDER: Record<OrderStatus, number> = { New: 0, Roasting: 1, Packed: 2, Shipped: 3, Delivered: 4, Cancelled: 5 };
const PAY_ORDER: Record<PaymentStatus, number> = { Overdue: 0, Unpaid: 1, Paid: 2 };

const COLUMNS: { key: SortKey; label: string; className: string; numeric?: boolean }[] = [
  { key: "number", label: "Order", className: "c-num" },
  { key: "customer", label: "Customer", className: "c-cust" },
  { key: "orderDate", label: "Ordered", className: "c-odate" },
  { key: "deliveryDate", label: "Delivery", className: "c-ddate" },
  { key: "items", label: "Items", className: "c-items", numeric: true },
  { key: "total", label: "Total", className: "c-total", numeric: true },
  { key: "status", label: "Status", className: "c-status" },
  { key: "payment", label: "Payment", className: "c-pay" },
];

interface Row {
  order: Order;
  total: number;
  items: number;
}

function isTyping(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || el.isContentEditable;
}

export function OrdersList({ scenario }: { scenario: Scenario }) {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [view, setViewState] = useState<ViewState>(scenario === "default" ? rememberedView : DEFAULT_VIEW);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [active, setActive] = useState(-1);
  const [bulkStatus, setBulkStatus] = useState<OrderStatus | "">("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [showKeys, setShowKeys] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const tbodyRef = useRef<HTMLTableSectionElement>(null);

  const setView = useCallback((patch: Partial<ViewState>) => {
    setViewState((v) => {
      const next = { ...v, page: 0, ...patch };
      if (scenario === "default") rememberedView = next;
      return next;
    });
    setActive(-1);
  }, [scenario]);

  // Load
  useEffect(() => {
    const ctrl = new AbortController();
    setOrders(null);
    setError(null);
    listOrders({ scenario, signal: ctrl.signal })
      .then((data) => setOrders(data))
      .catch((e: unknown) => {
        if (e instanceof DOMException && e.name === "AbortError") return;
        setError(e instanceof Error ? e.message : "Unknown error");
      });
    return () => ctrl.abort();
  }, [scenario, attempt]);

  // Toast auto-dismiss
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const rows: Row[] = useMemo(
    () => (orders ?? []).map((order) => ({ order, total: orderTotal(order), items: orderItemCount(order) })),
    [orders],
  );

  // Rows after every filter except status, used for the status tab counts.
  const baseFiltered = useMemo(() => {
    const q = view.q.trim().toLowerCase().replace(/^#/, "");
    return rows.filter(({ order: o }) => {
      if (q && !o.id.includes(q) && !o.customer.name.toLowerCase().includes(q) && !o.customer.contact.toLowerCase().includes(q)) return false;
      if (view.payment !== "any" && o.payment !== view.payment) return false;
      const dd = diffDays(o.deliveryDate, TODAY);
      switch (view.delivery) {
        case "today":
          return dd === 0;
        case "tomorrow":
          return dd === 1;
        case "next7":
          return dd >= 0 && dd <= 7;
        case "past":
          return dd < 0;
        case "custom":
          if (view.from && o.deliveryDate < view.from) return false;
          if (view.to && o.deliveryDate > view.to) return false;
          return true;
        default:
          return true;
      }
    });
  }, [rows, view.q, view.payment, view.delivery, view.from, view.to]);

  const statusCounts = useMemo(() => {
    const c: Record<string, number> = { all: baseFiltered.length };
    for (const s of ORDER_STATUSES) c[s] = 0;
    for (const r of baseFiltered) c[r.order.status]++;
    return c;
  }, [baseFiltered]);

  const filtered = useMemo(() => {
    const list = view.status === "all" ? baseFiltered.slice() : baseFiltered.filter((r) => r.order.status === view.status);
    const m = view.dir === "asc" ? 1 : -1;
    const cmp = (a: Row, b: Row): number => {
      switch (view.sort) {
        case "number":
          return Number(a.order.id) - Number(b.order.id);
        case "customer":
          return a.order.customer.name.localeCompare(b.order.customer.name);
        case "orderDate":
          return a.order.orderDate.localeCompare(b.order.orderDate);
        case "deliveryDate":
          return a.order.deliveryDate.localeCompare(b.order.deliveryDate);
        case "items":
          return a.items - b.items;
        case "total":
          return a.total - b.total;
        case "status":
          return STATUS_ORDER[a.order.status] - STATUS_ORDER[b.order.status];
        case "payment":
          return PAY_ORDER[a.order.payment] - PAY_ORDER[b.order.payment];
      }
    };
    list.sort((a, b) => cmp(a, b) * m || Number(b.order.id) - Number(a.order.id));
    return list;
  }, [baseFiltered, view.status, view.sort, view.dir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / view.pageSize));
  const page = Math.min(view.page, pageCount - 1);
  const pageRows = filtered.slice(page * view.pageSize, (page + 1) * view.pageSize);
  const filteredTotal = useMemo(() => filtered.reduce((s, r) => s + r.total, 0), [filtered]);

  const filtersActive =
    view.q !== "" || view.status !== "all" || view.payment !== "any" || view.delivery !== "any";

  const allOnPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(r.order.id));
  const someOnPageSelected = pageRows.some((r) => selected.has(r.order.id));

  const toggle = useCallback((id: string) => {
    setSelected((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }, []);

  const togglePage = () => {
    setSelected((s) => {
      const n = new Set(s);
      if (allOnPageSelected) pageRows.forEach((r) => n.delete(r.order.id));
      else pageRows.forEach((r) => n.add(r.order.id));
      return n;
    });
  };

  const selectAllFiltered = () => setSelected(new Set(filtered.map((r) => r.order.id)));

  const sortBy = (key: SortKey) => {
    if (view.sort === key) setView({ dir: view.dir === "asc" ? "desc" : "asc" });
    else setView({ sort: key, dir: key === "customer" || key === "status" || key === "payment" ? "asc" : "desc" });
  };

  const applyBulk = async () => {
    if (!bulkStatus || selected.size === 0) return;
    setBusy(true);
    const ids = [...selected];
    try {
      const changed = await updateOrderStatus(ids, bulkStatus);
      const map = new Map(changed.map((o) => [o.id, o]));
      setOrders((prev) => (prev ? prev.map((o) => map.get(o.id) ?? o) : prev));
      setToast(`${ids.length} order${ids.length === 1 ? "" : "s"} set to ${bulkStatus}`);
      setSelected(new Set());
      setBulkStatus("");
    } catch {
      setToast("Couldn’t update orders. Try again.");
    } finally {
      setBusy(false);
    }
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") {
        if (isTyping(e.target)) {
          (e.target as HTMLElement).blur();
          return;
        }
        if (showKeys) setShowKeys(false);
        else if (selected.size) setSelected(new Set());
        else setActive(-1);
        return;
      }
      if (isTyping(e.target)) return;
      const len = pageRows.length;
      switch (e.key) {
        case "/":
          e.preventDefault();
          searchRef.current?.focus();
          searchRef.current?.select();
          break;
        case "?":
          setShowKeys((v) => !v);
          break;
        case "j":
          if (len) setActive((a) => Math.min(len - 1, a + 1));
          break;
        case "k":
          if (len) setActive((a) => Math.max(0, a - 1));
          break;
        case "x":
          if (active >= 0 && pageRows[active]) toggle(pageRows[active].order.id);
          break;
        case "o":
        case "Enter":
          if (active >= 0 && pageRows[active] && !(e.target instanceof HTMLAnchorElement) && !(e.target instanceof HTMLButtonElement)) {
            e.preventDefault();
            router.push(`/orders/${pageRows[active].order.id}`);
          }
          break;
        case "[":
          if (page > 0) setView({ page: page - 1 });
          break;
        case "]":
          if (page < pageCount - 1) setView({ page: page + 1 });
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pageRows, active, selected.size, showKeys, page, pageCount, router, setView, toggle]);

  useEffect(() => {
    if (active < 0) return;
    const el = tbodyRef.current?.querySelectorAll("tr")[active];
    el?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const loading = orders === null && !error;
  const isEmpty = orders !== null && orders.length === 0;
  const noMatches = orders !== null && orders.length > 0 && filtered.length === 0;
  const controlsDisabled = loading || !!error || isEmpty;

  return (
    <div className="page page-list">
      <div className="page-head">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-sub" aria-live="polite">
            {loading && "Loading orders…"}
            {error && "Orders unavailable"}
            {isEmpty && "No orders yet"}
            {orders && orders.length > 0 && (
              <>
                <strong>{filtered.length.toLocaleString()}</strong> of {orders.length.toLocaleString()} orders
                <span className="sep">·</span>
                {fmtUSD(filteredTotal)}
              </>
            )}
          </p>
        </div>
        <div className="page-head-actions">
          <button type="button" className="btn btn-ghost btn-sm kbd-toggle" onClick={() => setShowKeys((v) => !v)} aria-expanded={showKeys} aria-controls="kbd-help">
            <kbd>?</kbd> Shortcuts
          </button>
        </div>
      </div>

      {showKeys && (
        <div id="kbd-help" className="kbd-help" role="region" aria-label="Keyboard shortcuts">
          <dl>
            <div><dt><kbd>/</kbd></dt><dd>Search</dd></div>
            <div><dt><kbd>j</kbd> <kbd>k</kbd></dt><dd>Next / previous row</dd></div>
            <div><dt><kbd>x</kbd></dt><dd>Select row</dd></div>
            <div><dt><kbd>o</kbd> <kbd>Enter</kbd></dt><dd>Open order</dd></div>
            <div><dt><kbd>[</kbd> <kbd>]</kbd></dt><dd>Previous / next page</dd></div>
            <div><dt><kbd>Esc</kbd></dt><dd>Clear selection</dd></div>
          </dl>
        </div>
      )}

      {/* Status tabs */}
      <div className="status-tabs" role="toolbar" aria-label="Filter by status">
        {(["all", ...ORDER_STATUSES] as const).map((s) => (
          <button
            key={s}
            type="button"
            className="status-tab"
            aria-pressed={view.status === s}
            disabled={controlsDisabled}
            onClick={() => setView({ status: s })}
          >
            {s !== "all" && <span className={`tab-dot status-${s.toLowerCase()}`} aria-hidden="true" />}
            {s === "all" ? "All" : s}
            {orders && orders.length > 0 && <span className="tab-count">{statusCounts[s]}</span>}
          </button>
        ))}
      </div>

      {/* Filter bar */}
      <div className="filterbar">
        <div className="search">
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true">
            <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <input
            ref={searchRef}
            id="order-search"
            type="search"
            placeholder="Search order #, café or contact"
            value={view.q}
            disabled={controlsDisabled}
            onChange={(e) => setView({ q: e.target.value })}
            autoComplete="off"
          />
          <kbd className="search-kbd" aria-hidden="true">/</kbd>
        </div>

        <label className="field">
          <span className="field-label">Payment</span>
          <select value={view.payment} disabled={controlsDisabled} onChange={(e) => setView({ payment: e.target.value as ViewState["payment"] })}>
            <option value="any">Any</option>
            {PAYMENT_STATUSES.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field-label">Delivery</span>
          <select
            value={view.delivery}
            disabled={controlsDisabled}
            onChange={(e) => {
              const d = e.target.value as DeliveryFilter;
              setView(d === "custom" ? { delivery: d, from: view.from || TODAY, to: view.to || addDays(TODAY, 7) } : { delivery: d });
            }}
          >
            <option value="any">Any date</option>
            <option value="today">Today</option>
            <option value="tomorrow">Tomorrow</option>
            <option value="next7">Next 7 days</option>
            <option value="past">Past</option>
            <option value="custom">Custom range…</option>
          </select>
        </label>

        {view.delivery === "custom" && (
          <div className="range">
            <label className="field">
              <span className="field-label">From</span>
              <input type="date" value={view.from} onChange={(e) => setView({ from: e.target.value })} />
            </label>
            <label className="field">
              <span className="field-label">To</span>
              <input type="date" value={view.to} min={view.from || undefined} onChange={(e) => setView({ to: e.target.value })} />
            </label>
          </div>
        )}

        {filtersActive && !controlsDisabled && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView({ ...DEFAULT_VIEW, sort: view.sort, dir: view.dir, pageSize: view.pageSize })}>
            Clear filters
          </button>
        )}
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="bulkbar" role="region" aria-label="Bulk actions">
          <span className="bulk-count">
            <strong>{selected.size}</strong> selected
          </span>
          {allOnPageSelected && selected.size < filtered.length && (
            <button type="button" className="linkbtn" onClick={selectAllFiltered}>
              Select all {filtered.length} matching
            </button>
          )}
          <div className="bulk-actions">
            <label className="sr-only" htmlFor="bulk-status">New status</label>
            <select id="bulk-status" value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value as OrderStatus)}>
              <option value="">Change status to…</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button type="button" className="btn btn-primary btn-sm" disabled={!bulkStatus || busy} onClick={applyBulk}>
              {busy ? "Applying…" : "Apply"}
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setSelected(new Set())}>
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Table / states */}
      <div className="table-card">
        {error ? (
          <div className="state-panel" role="alert">
            <svg className="state-icon state-icon-error" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M12 7v6M12 16.5v.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <h2 className="state-title">Couldn’t load orders</h2>
            <p className="state-text">
              The order service didn’t respond. Nothing was changed — your data is safe. Try again, and if it keeps failing, check the
              connection or contact whoever looks after the server.
            </p>
            <code className="state-code">{error}</code>
            <div className="state-actions">
              <button type="button" className="btn btn-primary" onClick={() => setAttempt((a) => a + 1)}>
                Retry
              </button>
              {scenario !== "default" && (
                <Link href="/orders" className="btn btn-ghost">Load demo data</Link>
              )}
            </div>
          </div>
        ) : isEmpty ? (
          <div className="state-panel">
            <svg className="state-icon" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">
              <path d="M4 7h16l-1.5 12.5a1.5 1.5 0 0 1-1.5 1.5H7a1.5 1.5 0 0 1-1.5-1.5L4 7z" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <h2 className="state-title">No orders yet</h2>
            <p className="state-text">
              Orders from email, phone and the web form will show up here as soon as they’re entered. Nothing needs packing right now.
            </p>
            {scenario !== "default" && (
              <div className="state-actions">
                <Link href="/orders" className="btn btn-ghost">Load demo data</Link>
              </div>
            )}
          </div>
        ) : (
          <div className="table-scroll">
            <table className="otable" aria-busy={loading} aria-describedby="table-caption">
              <caption id="table-caption" className="sr-only">
                Orders, sorted by {COLUMNS.find((c) => c.key === view.sort)?.label} {view.dir === "asc" ? "ascending" : "descending"}
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="c-check">
                    <input
                      type="checkbox"
                      aria-label="Select all orders on this page"
                      checked={allOnPageSelected}
                      ref={(el) => {
                        if (el) el.indeterminate = !allOnPageSelected && someOnPageSelected;
                      }}
                      disabled={loading || pageRows.length === 0}
                      onChange={togglePage}
                    />
                  </th>
                  {COLUMNS.map((c) => (
                    <th
                      key={c.key}
                      scope="col"
                      className={`${c.className}${c.numeric ? " num" : ""}`}
                      aria-sort={view.sort === c.key ? (view.dir === "asc" ? "ascending" : "descending") : "none"}
                    >
                      <button type="button" className="sort-btn" onClick={() => sortBy(c.key)} disabled={loading}>
                        {c.label}
                        <span className={`sort-ind${view.sort === c.key ? " on" : ""}`} aria-hidden="true">
                          {view.sort === c.key ? (view.dir === "asc" ? "▲" : "▼") : "▲"}
                        </span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody ref={tbodyRef}>
                {loading &&
                  Array.from({ length: 12 }, (_, i) => (
                    <tr key={i} className="skeleton-row" aria-hidden="true">
                      <td className="c-check"><span className="sk sk-box" /></td>
                      <td className="c-num"><span className="sk" style={{ width: 52 }} /></td>
                      <td className="c-cust"><span className="sk" style={{ width: `${55 + ((i * 37) % 40)}%` }} /></td>
                      <td className="c-odate"><span className="sk" style={{ width: 44 }} /></td>
                      <td className="c-ddate"><span className="sk" style={{ width: 64 }} /></td>
                      <td className="c-items num"><span className="sk" style={{ width: 20 }} /></td>
                      <td className="c-total num"><span className="sk" style={{ width: 60 }} /></td>
                      <td className="c-status"><span className="sk sk-pill" /></td>
                      <td className="c-pay"><span className="sk" style={{ width: 46 }} /></td>
                    </tr>
                  ))}
                {noMatches && (
                  <tr className="no-match-row">
                    <td colSpan={COLUMNS.length + 1}>
                      <div className="state-panel state-panel-inline">
                        <h2 className="state-title">No orders match these filters</h2>
                        <p className="state-text">Try a different search, or widen the delivery date range.</p>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView({ ...DEFAULT_VIEW, sort: view.sort, dir: view.dir, pageSize: view.pageSize })}>
                          Clear filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
                {pageRows.map(({ order: o, total, items }, i) => {
                  const rel = fmtRelativeDay(o.deliveryDate);
                  const isSel = selected.has(o.id);
                  const dd = diffDays(o.deliveryDate, TODAY);
                  const urgent = dd <= 1 && dd >= 0 && (o.status === "New" || o.status === "Roasting");
                  return (
                    <tr
                      key={o.id}
                      className={`${isSel ? "is-selected" : ""}${i === active ? " is-active" : ""}${o.status === "Cancelled" ? " is-cancelled" : ""}`}
                      onClick={(e) => {
                        const t = e.target as HTMLElement;
                        if (t.closest("a, button, input, label")) return;
                        setActive(i);
                        router.push(`/orders/${o.id}`);
                      }}
                    >
                      <td className="c-check">
                        <input type="checkbox" aria-label={`Select order ${o.number}`} checked={isSel} onChange={() => toggle(o.id)} />
                      </td>
                      <td className="c-num">
                        <Link href={`/orders/${o.id}`} className="order-link" onFocus={() => setActive(i)}>
                          {o.number}
                        </Link>
                      </td>
                      <td className="c-cust">
                        <span className="cust-name">{o.customer.name}</span>
                        <span className="cust-meta">{o.address.city} · {o.channel}</span>
                      </td>
                      <td className="c-odate">
                        <span className="muted">{fmtDate(o.orderDate)}</span>
                      </td>
                      <td className="c-ddate">
                        <span className={`ddate${dd === 0 ? " is-today" : ""}${urgent ? " is-urgent" : ""}`}>{rel.label}</span>
                        <span className="cust-meta">{rel.label === "Today" || rel.label === "Tomorrow" ? o.deliveryWindow : rel.sub}</span>
                      </td>
                      <td className="c-items num">{items}</td>
                      <td className="c-total num">{fmtUSD(total)}</td>
                      <td className="c-status">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="c-pay">
                        <PaymentBadge payment={o.payment} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {orders && filtered.length > 0 && (
          <div className="pager">
            <span className="pager-info">
              {page * view.pageSize + 1}–{Math.min(filtered.length, (page + 1) * view.pageSize)} of {filtered.length}
            </span>
            <label className="field field-inline">
              <span className="field-label">Rows</span>
              <select value={view.pageSize} onChange={(e) => setView({ pageSize: Number(e.target.value) })}>
                {[25, 50, 100, 250].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
            <div className="pager-btns">
              <button type="button" className="btn btn-ghost btn-sm" disabled={page === 0} onClick={() => setView({ page: page - 1 })} aria-label="Previous page">
                ‹ Prev
              </button>
              <span className="pager-page">
                {page + 1} / {pageCount}
              </span>
              <button type="button" className="btn btn-ghost btn-sm" disabled={page >= pageCount - 1} onClick={() => setView({ page: page + 1 })} aria-label="Next page">
                Next ›
              </button>
            </div>
          </div>
        )}
      </div>

      <nav className="demo-states" aria-label="Preview list states">
        <span>Preview state:</span>
        <Link href="/orders" aria-current={scenario === "default" ? "page" : undefined}>Data</Link>
        <Link href="/orders?state=loading" aria-current={scenario === "loading" ? "page" : undefined}>Loading</Link>
        <Link href="/orders?state=empty" aria-current={scenario === "empty" ? "page" : undefined}>Empty</Link>
        <Link href="/orders?state=error" aria-current={scenario === "error" ? "page" : undefined}>Error</Link>
      </nav>

      <div className="toast-region" aria-live="polite">
        {toast && <div className="toast">{toast}</div>}
      </div>
    </div>
  );
}
