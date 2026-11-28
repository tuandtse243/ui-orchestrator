import type { Metadata } from "next";
import { OrdersList } from "@/components/orders-list";
import type { Scenario } from "@/lib/api";

export const metadata: Metadata = { title: "Orders" };

const SCENARIOS: Scenario[] = ["loading", "empty", "error"];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const raw = typeof sp.state === "string" ? sp.state : "";
  const scenario: Scenario = (SCENARIOS as string[]).includes(raw) ? (raw as Scenario) : "default";
  return <OrdersList key={scenario} scenario={scenario} />;
}
