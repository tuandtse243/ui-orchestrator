import type { OrderStatus, PaymentStatus } from "@/lib/types";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span className={`badge status-${status.toLowerCase()}`}>
      <span className="badge-dot" aria-hidden="true" />
      {status}
    </span>
  );
}

export function PaymentBadge({ payment }: { payment: PaymentStatus }) {
  return <span className={`pay pay-${payment.toLowerCase()}`}>{payment}</span>;
}
