import { TODAY, addDays, diffDays } from "./dates";
import type {
  Customer,
  LineItem,
  Order,
  OrderStatus,
  PaymentStatus,
  Roast,
  TimelineEvent,
} from "./types";

/** Deterministic PRNG so server and client render the same mock data. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CAFE_A = [
  "Little", "Copper", "North", "Ember", "Juniper", "Harbor", "Saltwater", "Lantern",
  "Sparrow", "Kettle", "Fig & Ash", "Wren", "Pine Street", "Common", "Morning",
  "Blue Door", "Two Rivers", "Hollow", "Cinder", "Orchard",
];
const CAFE_B = ["Café", "Coffee Bar", "Espresso", "Coffee House", "Kitchen", "Bakery & Coffee"];
const OFFICES = [
  "Brightline Offices", "Meridian Law Group", "Halcyon Studios", "Parkside Clinic",
  "Arbor Tech HQ", "Westgate Cowork", "Northfield Library", "Crescent Dental",
];
const FIRST = ["Maya", "Jonah", "Priya", "Luis", "Hannah", "Theo", "Ana", "Sam", "Grace", "Omar", "Rosa", "Ben", "Ivy", "Kenji", "Leah", "Marco"];
const LAST = ["Nguyen", "Patel", "Okafor", "Lindqvist", "Garcia", "Brooks", "Kim", "Moreau", "Fischer", "Alvarez", "Shah", "Reyes"];
const STREETS = ["Market St", "Alder Ave", "Front St", "Division St", "Belmont Ave", "Hawthorne Blvd", "Mill Rd", "Union Ave", "2nd Ave", "Water St"];
const CITIES: [string, string, string][] = [
  ["Portland", "OR", "972"],
  ["Beaverton", "OR", "970"],
  ["Vancouver", "WA", "986"],
  ["Lake Oswego", "OR", "970"],
  ["Hillsboro", "OR", "971"],
];
const WINDOWS = ["06:00–08:00", "08:00–10:00", "10:00–12:00", "12:00–14:00", "14:00–16:00"];
const ROUTES = ["Van A · Westside", "Van B · Eastside", "Van C · North", "Courier"];

interface Coffee {
  sku: string;
  name: string;
  origin: string;
  roast: Roast;
  base: number; // price per 12 oz
}
const COFFEES: Coffee[] = [
  { sku: "HSE-ESP", name: "House Espresso", origin: "Brazil / Colombia blend", roast: "Espresso", base: 11 },
  { sku: "ETH-YIR", name: "Ethiopia Yirgacheffe", origin: "Gedeo, Ethiopia", roast: "Light", base: 15 },
  { sku: "COL-HUI", name: "Colombia Huila", origin: "Huila, Colombia", roast: "Medium", base: 13 },
  { sku: "BRA-CER", name: "Brazil Cerrado", origin: "Cerrado Mineiro, Brazil", roast: "Medium", base: 10.5 },
  { sku: "GUA-ANT", name: "Guatemala Antigua", origin: "Antigua, Guatemala", roast: "Medium", base: 13.5 },
  { sku: "KEN-AA", name: "Kenya AA Nyeri", origin: "Nyeri, Kenya", roast: "Light", base: 17 },
  { sku: "SUM-MAN", name: "Sumatra Mandheling", origin: "North Sumatra, Indonesia", roast: "Dark", base: 12.5 },
  { sku: "DEC-SWP", name: "Decaf Swiss Water", origin: "Huila, Colombia", roast: "Medium", base: 13 },
  { sku: "FRN-BLD", name: "Foundry Dark Blend", origin: "Peru / Sumatra blend", roast: "Dark", base: 10 },
  { sku: "SEA-WIN", name: "Winter Seasonal", origin: "Rotating", roast: "Medium", base: 14 },
];
const BAGS: { size: string; mult: number }[] = [
  { size: "12 oz", mult: 1 },
  { size: "2 lb", mult: 2.4 },
  { size: "5 lb", mult: 5.4 },
];
const NOTES = [
  "",
  "",
  "",
  "Back door delivery — ring bell twice. Closed Mondays.",
  "Please grind 2 bags for batch brew (coarse).",
  "Leave with front desk if before 8am.",
  "Standing weekly order. Invoice to accounts@ address on file.",
  "Customer asked to swap Kenya for Ethiopia if Kenya is short.",
  "New espresso machine install — include 1 extra 12 oz of House Espresso for dial-in, no charge.",
  "Loading zone only on Market St side.",
  "Call on arrival, staff may be in back.",
];

const TEAM = ["Dana", "Marcus", "Ines", "Ray"];

function pick<T>(rng: () => number, arr: readonly T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

function makeCustomers(rng: () => number): Customer[] {
  const out: Customer[] = [];
  const seen = new Set<string>();
  while (out.length < 64) {
    const isOffice = rng() < 0.18;
    const name = isOffice ? pick(rng, OFFICES) : `${pick(rng, CAFE_A)} ${pick(rng, CAFE_B)}`;
    if (seen.has(name)) continue;
    seen.add(name);
    const first = pick(rng, FIRST);
    const last = pick(rng, LAST);
    const slug = name.toLowerCase().replace(/[^a-z]+/g, "");
    out.push({
      id: `C-${200 + out.length}`,
      name,
      type: isOffice ? "Office" : "Café",
      contact: `${first} ${last}`,
      phone: `(503) 555-${String(1000 + Math.floor(rng() * 8999)).slice(0, 4)}`,
      email: `${first.toLowerCase()}@${slug.slice(0, 14)}.example`,
      terms: rng() < 0.7 ? "Net 14" : "Net 30",
    });
  }
  return out;
}

function ts(date: string, hour: number, minute: number): string {
  return `${date}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00Z`;
}

export function generateOrders(count = 248): Order[] {
  const rng = mulberry32(20261126);
  const customers = makeCustomers(rng);

  const drafts = Array.from({ length: count }, () => {
    const orderDate = addDays(TODAY, -Math.floor(Math.pow(rng(), 1.8) * 40)); // skew toward recent
    const deliveryDate = addDays(orderDate, 1 + Math.floor(rng() * 5));
    return { orderDate, deliveryDate, r: rng() };
  }).sort((a, b) => (a.orderDate < b.orderDate ? -1 : a.orderDate > b.orderDate ? 1 : a.r - b.r));

  return drafts
    .map((d, i): Order => {
      const n = 10301 + i;
      const customer = pick(rng, customers);
      const [city, state, zipPrefix] = pick(rng, CITIES);
      const dd = diffDays(d.deliveryDate, TODAY);

      // Status follows the delivery date so the data reads like real operations.
      let status: OrderStatus;
      const r = rng();
      if (dd < 0) status = r < 0.94 ? "Delivered" : "Cancelled";
      else if (dd === 0) status = r < 0.55 ? "Shipped" : r < 0.8 ? "Delivered" : "Packed";
      else if (dd === 1) status = r < 0.5 ? "Packed" : r < 0.85 ? "Roasting" : "Shipped";
      else status = r < 0.55 ? "New" : r < 0.95 ? "Roasting" : "Cancelled";

      let payment: PaymentStatus;
      const p = rng();
      if (status === "Cancelled") payment = "Unpaid";
      else if (status === "Delivered") {
        const termsDays = customer.terms === "Net 30" ? 30 : 14;
        payment = dd < -termsDays ? (p < 0.85 ? "Paid" : "Overdue") : p < 0.6 ? "Paid" : "Unpaid";
      } else payment = p < 0.25 ? "Paid" : "Unpaid";

      const lineCount = 1 + Math.floor(rng() * (customer.type === "Office" ? 3 : 5));
      const used = new Set<string>();
      const items: LineItem[] = [];
      for (let k = 0; k < lineCount; k++) {
        const c = pick(rng, COFFEES);
        const bag = customer.type === "Office" ? pick(rng, BAGS.slice(0, 2)) : pick(rng, BAGS);
        const key = c.sku + bag.size;
        if (used.has(key)) continue;
        used.add(key);
        items.push({
          sku: `${c.sku}-${bag.size.replace(/\s/g, "").toUpperCase()}`,
          coffee: c.name,
          origin: c.origin,
          roast: c.roast,
          bagSize: bag.size,
          quantity: 1 + Math.floor(rng() * (bag.size === "5 lb" ? 6 : 12)),
          unitPrice: Math.round(c.base * bag.mult * 0.85 * 100) / 100,
        });
      }

      const timeline: TimelineEvent[] = [];
      const placedH = 7 + Math.floor(rng() * 10);
      timeline.push({ kind: "status", label: "Order placed", at: ts(d.orderDate, placedH, Math.floor(rng() * 60)), by: customer.contact });
      if (status === "Cancelled") {
        timeline.push({ kind: "status", label: "Cancelled", at: ts(addDays(d.orderDate, 1), 10, 12), by: pick(rng, TEAM) });
      } else {
        const flow: OrderStatus[] = ["Roasting", "Packed", "Shipped", "Delivered"];
        const reached = flow.slice(0, flow.indexOf(status as OrderStatus) + 1);
        const dates: Record<string, [string, number]> = {
          Roasting: [addDays(d.deliveryDate, -2), 6],
          Packed: [addDays(d.deliveryDate, -1), 14],
          Shipped: [d.deliveryDate, 5],
          Delivered: [d.deliveryDate, 9],
        };
        for (const s of reached) {
          const [date, h] = dates[s];
          timeline.push({ kind: "status", label: s, at: ts(date < d.orderDate ? d.orderDate : date, h, Math.floor(rng() * 60)), by: s === "Delivered" ? "Driver" : pick(rng, TEAM) });
        }
        if (payment === "Paid") {
          const payDate = status === "Delivered" ? addDays(d.deliveryDate, Math.min(5, -dd)) : d.orderDate;
          timeline.push({ kind: "payment", label: "Payment received", at: ts(payDate, 16, Math.floor(rng() * 60)), by: "Accounts" });
        }
      }
      timeline.sort((a, b) => (a.at < b.at ? -1 : 1));

      return {
        id: String(n),
        number: `#${n}`,
        customer,
        channel: pick(rng, ["Email", "Phone", "Web form"] as const),
        orderDate: d.orderDate,
        deliveryDate: d.deliveryDate,
        deliveryWindow: pick(rng, WINDOWS),
        route: pick(rng, ROUTES),
        address: {
          line1: `${100 + Math.floor(rng() * 4800)} ${pick(rng, STREETS)}`,
          line2: rng() < 0.25 ? `Suite ${100 + Math.floor(rng() * 300)}` : undefined,
          city,
          state,
          zip: `${zipPrefix}${String(Math.floor(rng() * 99)).padStart(2, "0")}`,
        },
        items,
        status,
        payment,
        notes: pick(rng, NOTES),
        timeline,
      };
    })
    .reverse(); // newest first
}
