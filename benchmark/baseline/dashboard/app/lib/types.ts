export const ORDER_STATUSES = [
  "New",
  "Roasting",
  "Packed",
  "Shipped",
  "Delivered",
  "Cancelled",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const PAYMENT_STATUSES = ["Paid", "Unpaid", "Overdue"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export type Roast = "Light" | "Medium" | "Dark" | "Espresso";

export interface LineItem {
  sku: string;
  coffee: string;
  origin: string;
  roast: Roast;
  bagSize: string;
  quantity: number;
  unitPrice: number; // USD
}

export interface Customer {
  id: string;
  name: string;
  type: "Café" | "Office";
  contact: string;
  phone: string;
  email: string;
  terms: string;
}

export interface Address {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  zip: string;
}

export interface TimelineEvent {
  kind: "status" | "payment" | "note";
  label: string;
  at: string; // ISO timestamp
  by: string;
}

export interface Order {
  id: string; // URL-safe id, e.g. "10452"
  number: string; // display number, e.g. "#10452"
  customer: Customer;
  channel: "Email" | "Phone" | "Web form";
  orderDate: string; // YYYY-MM-DD
  deliveryDate: string; // YYYY-MM-DD
  deliveryWindow: string; // e.g. "08:00–10:00"
  route: string;
  address: Address;
  items: LineItem[];
  status: OrderStatus;
  payment: PaymentStatus;
  notes: string;
  timeline: TimelineEvent[];
}

export function orderTotal(o: Order): number {
  return o.items.reduce((sum, li) => sum + li.unitPrice * li.quantity, 0);
}

export function orderItemCount(o: Order): number {
  return o.items.reduce((sum, li) => sum + li.quantity, 0);
}

/** The next step in the normal fulfilment flow, if any. */
export function nextStatus(s: OrderStatus): OrderStatus | null {
  switch (s) {
    case "New":
      return "Roasting";
    case "Roasting":
      return "Packed";
    case "Packed":
      return "Shipped";
    case "Shipped":
      return "Delivered";
    default:
      return null;
  }
}
