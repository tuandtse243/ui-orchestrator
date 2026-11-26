/**
 * Mock cart API. Will be swapped for Shopify Storefront API (cartLinesAdd).
 * `simulateError` lets QA reproduce the failure state.
 */
export class CartError extends Error {}

export async function addToCartRequest(
  slug: string,
  quantity: number,
  opts: { simulateError?: boolean } = {},
): Promise<{ slug: string; quantity: number }> {
  await new Promise((r) => setTimeout(r, 700));
  if (opts.simulateError) {
    throw new CartError("We couldn't reach the cart. Your item wasn't added.");
  }
  return { slug, quantity };
}
