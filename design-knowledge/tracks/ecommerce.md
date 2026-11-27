---
track: ecommerce
applies_when: [ecommerce]        # profile id in the ledger; the pack is loaded only when the project's profile matches
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · E-commerce

Conditionally loaded knowledge (design.md D3). Load only when `ledger.md` records the `ecommerce` profile. M1 scope: home page, listing/collection and product detail page (PDP). Checkout is handled by the platform (headless Shopify…) and is out of scope.

## Trusted patterns

- **The home page leads to products fast:** the product line appears within the first 1–2 screens; a short brand positioning line; categorized by buyer need (skin type, problem, purpose) when the brief has it.
- **PDP on mobile, in decision order:** image → name + price + volume/variant → add-to-cart button → main benefits → detailed information (ingredients, usage, who it suits) → shipping/returns.
- **Scannable detail information:** full ingredients but with an explanatory layer; accordion or tabs for long parts, the most important part open by default.
- **The add-to-cart button** is always reachable on mobile (a sticky bottom bar once the original button has scrolled past).
- **In-place cart feedback:** the header count updates, a short confirmation (drawer or toast) with a way forward; no forced page navigation.
- **Trust comes from real information:** shipping, returns, origin, ingredients — not badges and fabricated reviews.
- **Consistent product images:** same ratio, same background, same shooting angle across the grid; placeholders state what image is needed.

## Mandatory UX checklist

- [ ] Price, volume/variant, stock status are shown near the add-to-cart button.
- [ ] PDP states: **out of stock** (disabled button + an alternative path such as notify-when-available), **adding** (loading, guard against repeated clicks), **added successfully**, **add-to-cart error** (message + retry) — reachable via `?state=` or mock data.
- [ ] Variant/quantity selection works with the keyboard and has labels; out-of-stock variants are distinguished by more than color.
- [ ] Gallery: the large image has `alt`, thumbnails are buttons whose accessible name matches their content (the `label-content-name-mismatch` error is common at baseline).
- [ ] Product grid: images share the same ratio, name + price are always visible, the touch area of the whole card is ≥ 44px.
- [ ] No fabricated ratings/stars/reviews (AP-11); a review section without reviews yet shows the placeholder "Needed from client: reviews" (written in the site language).
- [ ] Free-shipping threshold and policies match the brief word for word; anything not in the brief becomes a question to the client, never invented.
- [ ] Mobile first: check the PDP at 375 before refining desktop.

## Extra captures (critic)

Config keys in `site/qa/shoot.config.json` (images exist at every viewport 1440/768/375 — see `studio-starter/README.md` section Shoot):

- PDP first screen and the add-to-cart button position: PDP route `"viewport": true` → `viewport.png`; the button carries `data-primary-cta` so the `layout` gate checks it is in the first screen at 1440 and 375.
- Sticky add-to-cart bar once scrolled: `"captures": [{ "name": "sticky-atc", "scrollY": 1500 }]` → `capture-sticky-atc.png`.
- PDP in every state in the checklist: `"states": ["out-of-stock", "adding", "success", "error"]` (`?state=`, needs `data-state`).
- Cart/drawer open after adding (if any): `"captures": [{ "name": "cart-open", "click": "[data-primary-cta]", "waitMs": 800 }]`.
- Hover + focus of the product card and the add-to-cart button: `"interactions": [{ "name": "product-card", "selector": "[data-shoot=product-card]", "action": "hover" }, { …, "action": "focus" }, { "name": "add-to-cart", "selector": "[data-primary-cta]", "action": "focus" }]`.
- Expanded ingredients/details section: `"captures": [{ "name": "details-open", "scrollY": <position>, "click": "[data-shoot=details-toggle]" }]`.
- Product grid at 768 (most prone to image ratio drift): `section-<grid>.png` from `"sections": "[data-section]"` at the 768 viewport.

## Clichés

- Skincare/beauty: beige background, thin serif, pebble and leaf photos, "clean beauty" (often something clients ask to avoid).
- Full-screen lifestyle photo hero with centered white text (AP-01, AP-10).
- "Bestseller", "Limited" badges, promotion countdowns that are not real.
- 5-star ratings and "Loved by 50,000+ customers" with no source (AP-11).
- Discount pop-up immediately on entry covering the product.
- 4-column product grid repeated in every home page section (AP-02).
