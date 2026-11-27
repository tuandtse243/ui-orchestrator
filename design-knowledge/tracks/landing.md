---
track: landing
applies_when: [landing]          # profile id in the ledger; the pack is loaded only when the project's profile matches
loaded_by: [design-research, design-direction, design-content, design-build, design-critic]
---

# Track pack · Landing / marketing

Conditionally loaded knowledge (design.md D3). Load only when `ledger.md` records the `landing` profile. Do not load for e-commerce or dashboard projects, even when that project has an introduction page.

## Trusted patterns

- **The first screen answers 3 questions:** what the product is, who it is for, what to do next. The headline states a concrete result for the right audience; the subhead says how; one clear primary CTA, with the secondary CTA clearly lighter.
- **Show the product early:** a real image/UI, a mockup of the main flow, or an illustration of the mechanism — not an abstract image.
- **Persuasion order:** problem → how it works (3–4 steps) → features by benefit → evidence (only when real) → pricing → FAQ handling objections → repeated CTA.
- **Transparent pricing:** plans, billing unit (per month / per location), what is and is not included, trial terms.
- **FAQ** answers the audience's real objections (setup time, data migration, cancellation, security), not self-congratulating questions.
- **Repeated CTA** at the bottom and in the sticky header on mobile, with the same label and the same action.
- **Section rhythm:** alternate compositions (text + offset image, numbered step list, pricing table, accordion), at most 2 times for the same composition (design-build spec).

## Mandatory UX checklist

- [ ] Headline + primary CTA are within the first screen at 1440 and 375.
- [ ] The CTA label states the action and result ("Start 14-day free trial"), not a generic "Get started" when the brief has more specific information.
- [ ] No fabricated evidence (AP-11): testimonials, logos, figures only when the brief has them; empty spots show the placeholder "Needed from client: …" (written in the site language).
- [ ] Forms (sign-up, trial): visible labels, specific per-field errors, submitting / success / error states.
- [ ] Anchor navigation to the main sections; skip link; the header does not cover anchors when scrolling.
- [ ] Pricing and terms (trial, setup fee, cancellation) match the brief word for word.
- [ ] Mobile: touch targets ≥ 44px, the primary CTA is always reachable.
- [ ] Images have `alt` describing their purpose; AI-generated illustrations are labeled as illustration.

## Extra captures (critic)

Config keys in `site/qa/shoot.config.json` (home page route; images exist at every viewport 1440/768/375 — see `studio-starter/README.md` section Shoot):

- First screen (viewport, not full-page): `"viewport": true` → `viewport.png`.
- Sticky header after scrolling: `"captures": [{ "name": "sticky-header", "scrollY": 1200 }]` → `capture-sticky-header.png`.
- Mobile menu open: `"captures": [{ "name": "menu-open", "click": "[data-shoot=menu-toggle]" }]` → `capture-menu-open.png` (the 375 image is the one to review).
- Hover + focus of the primary CTA and secondary CTA: `"interactions": [{ "name": "cta-primary", "selector": "[data-primary-cta]", "action": "hover" }, { …, "action": "focus" }, { "name": "cta-secondary", "selector": "[data-shoot=cta-secondary]", … }]`.
- Trial/sign-up form with error and success: `"states": ["error", "success"]` on the route with the form (`?state=`, needs `data-state`).
- FAQ with one item open: `"captures": [{ "name": "faq-open", "scrollY": <FAQ position>, "click": "[data-shoot=faq-first]" }]`.
- Pricing table at 375 (the most fragile): `section-pricing.png` from `"sections": "[data-section]"` (the section has `data-section="pricing"`).
- Primary CTA in the first screen: attach `data-primary-cta` so the `layout` gate checks it at 1440 and 375.

## Clichés

- Centered hero on a purple/blue gradient (AP-01); floating tilted laptop mockup.
- "Trusted by" with gray logos that are not real (AP-11); "Join 10,000+ teams".
- Three consecutive icon card grids for features / benefits / why us (AP-02).
- Headlines "The all-in-one platform for …", "Supercharge your …", "Unlock …" (AP-12).
- Counting number tickers and fade-in on every section when scrolling (AP-08).
- Color blobs and dot patterns in section corners (AP-07).
- Testimonial carousel with stock portrait photos (AP-10, AP-11).
