# Anti-pattern library

Used by the critic (anti-slop lens) and by `design-direction` when self-checking before Gate B. The question is always: **does this choice have a reason, and does it belong to this industry / brand?** No entry bans a style. A choice that matches a sign but also matches the **Exception**, with a reason recorded in `direction.md` or the brief, is **not** flagged.

Each entry: **Signs** (visible in screenshots or code), **Harm**, **Exception** (when it is NOT a defect). When the critic cites an entry, record its `AP-NN` id.

Original source: handover §6.1. Add new entries only through the lesson promotion process (≥2 projects + user approval, anonymized).

---

### AP-01 Centered hero on a generic gradient background
- **Signs:** Headline + subhead + 2 buttons centered, purple/blue gradient or mesh background, no product image or evidence in the first screen.
- **Harm:** Looks like every SaaS template; the first screen does not say what the product does for whom; clients cannot tell the brand apart.
- **Exception:** The product is genuinely abstract with no interface to show and the direction makes typography the main character; or the gradient comes from the client's existing brand colors (recorded in the brief/direction).

### AP-02 One repeated card grid in every section
- **Signs:** ≥3 sections on the same page use the same 3-column grid of icon + title + paragraph cards.
- **Harm:** The page loses rhythm, all content has the same weight, readers skim past everything.
- **Exception:** Catalogue / listing pages where the grid is the nature of the content (products, articles); or at most 2 times with genuinely parallel content (design-build spec: a composition is used no more than 2 times per page).

### AP-03 Random gradient with no brand reason
- **Signs:** Gradient on buttons, text, borders or backgrounds whose colors are not in the direction's palette.
- **Harm:** Dilutes the palette, lowers contrast in ways that are hard to measure, a sign of "made by AI".
- **Exception:** Gradient taken from real material / packaging / product photos recorded in the direction; functional gradient (fade masking scrolled content, skeleton loading).

### AP-04 Glassmorphism with no purpose
- **Signs:** Translucent blurred panel + backdrop-blur + thin white border placed over a photo or color-blob background, in multiple layers.
- **Harm:** Unstable text contrast (the contrast gate often cannot decide), performance cost, hides the content behind it for no reason.
- **Exception:** A floating layer over dynamic content that needs to keep the context behind it (navigation bar over video/map, media control overlay); a product whose platform visual language uses this material (apps for the Apple ecosystem) and this is recorded in the direction. Text on the blurred layer must still pass the contrast gate.

### AP-05 Excessive, uniform rounding
- **Signs:** Everything (cards, buttons, images, inputs, sections) has the same large radius ≥ 20px, including data tables and product images.
- **Harm:** All components look alike, losing the precision needed for finance/health/dashboards; wastes space at high density.
- **Exception:** Brands for children, friendly consumer products, or a direction that chooses soft shapes as its theme and still tiers the radius (different radius tokens per level).

### AP-06 Default typography that does not fit the brand
- **Signs:** Inter / system-ui / Roboto for both headline and body with no explanation in the direction; an even type scale with no emphasis; line length > 90 characters.
- **Harm:** Loses personality, fails to convey the target emotion.
- **Exception:** Dashboards / internal tools where data legibility and scan speed matter more than personality (system font or a neutral grotesk is the right choice); the brand already has a guideline that uses that font.

### AP-07 Blobs, random decorative shapes
- **Signs:** Blurred circles, waves, dot patterns, squiggles scattered in section corners, unrelated to the content.
- **Harm:** Adds noise, a template sign, makes mobile feel cramped.
- **Exception:** Shapes derived from the logo, product or industry (for example the cut lines of a tooth for dental, coffee-bean grain for a roaster) and used consistently as a system.

### AP-08 Excessive animation
- **Signs:** Every section fades/slides in on scroll; multi-layer parallax; counting numbers; custom cursor; infinite looping animation on decorative elements.
- **Harm:** Slows access to content, uncomfortable for motion-sensitive people, critique screenshots have blank areas, the reduced-motion gate fails.
- **Exception:** Creative/portfolio sites where motion is the product (creative profile), with a complete reduced-motion alternative; functional motion (action feedback, state transitions, loading) is always allowed.

### AP-09 Inconsistent spacing
- **Signs:** Gaps between different sections/blocks do not follow a scale; odd px values (13, 27, 45) in code; left edges of blocks do not align.
- **Harm:** Looks "almost right", unprofessional; hard to maintain.
- **Exception:** Deliberately uneven spacing to group content (closer within a group, farther between groups) — still must come from the spacing tokens.

### AP-10 Generic stock photos
- **Signs:** Smiling person looking at a laptop, handshake, glass office, abstract 3D imagery; the image does not show the product, real users or the industry context.
- **Harm:** Loses trust, communicates nothing; clients recognize stock immediately.
- **Exception:** None. When there are no real photos, use an **art-directed placeholder** (ratio, crop, tone, description of the image needed) as the design-direction spec requires; AI-generated images must be clearly labeled as illustration.

### AP-11 Fabricated evidence: testimonials, logos, figures, awards
- **Signs:** Testimonials with personal names, "trusted by" logos, "10,000+ customers", "99.9% uptime", star ratings, that the brief does not provide.
- **Harm:** False, legal and reputational risk for the client; violates the design-content spec.
- **Exception:** None. Where evidence is needed, show the placeholder "Needed from client: …" (written in the site language) and add a question to the ledger.

### AP-12 Repeated generic placeholder / copy
- **Signs:** Lorem ipsum; headlines that apply to any product ("Unlock your full potential", "The future of X"); the same description sentence repeated across several cards.
- **Harm:** Does not say what the product does for whom; the critic and the client cannot judge the layout with real content.
- **Exception:** None in direction and build. Placeholders are allowed only for missing evidence/images and must state what is needed.

### AP-13 Weak content hierarchy
- **Signs:** Many elements of the same size/weight compete; the primary CTA does not stand out from the secondary CTA; in tables, important columns (status, amount) do not stand out.
- **Harm:** Users do not know what to read first or do next; lowers conversion and processing speed.
- **Exception:** Reference/documentation pages where items are genuinely equal (lookup tables) — but headings and navigation must still be hierarchical.

### AP-14 Desktop-first that breaks on mobile
- **Signs:** At 375px: horizontal overflow, hero text too small or too large, buttons stacked tightly, squeezed tables, touch targets < 44px, menu covering content.
- **Harm:** Loses most users (e-commerce is often > 60% mobile); the overflow gate fails.
- **Exception:** Internal tools where the brief confirms desktop-only use — still no horizontal overflow, but may be simplified (turn tables into cards, hide secondary columns).

### AP-15 Only the hero is polished, later sections are sloppy
- **Signs:** The first screen has clear art direction; from the 3rd section onward it is blocks of text + default card grids, with none of the direction's typography/imagery/rhythm.
- **Harm:** Clients viewing the whole page see quality drop; the direction is not executed.
- **Exception:** None. The critic compares screenshots of every section against the direction, not only the hero.

### AP-16 Copying a reference instead of synthesizing principles
- **Signs:** Layout, font pairing, palette or illustration nearly identical to a reference card; using elements listed in the card's `do_not_copy`.
- **Harm:** Copyright risk, does not belong to the client's brand, loses credibility.
- **Exception:** Common, industry-standard UX patterns (cart position, breadcrumb, table with sticky header) — those are conventions, not copying, as long as the visual part is the direction's own.

### AP-17 Color used only for decoration, carrying no meaning
- **Signs:** The accent color is used for buttons, links, status labels and decorative shapes alike; status colors (error/success) coincide with brand colors.
- **Harm:** Users cannot tell what is clickable or which state is an error; especially harmful in dashboards.
- **Exception:** A deliberately monochrome brand, when states are still distinguishable by shape/text label, not by color alone.

### AP-18 Admin-template-style dashboard
- **Signs:** Dark sidebar + 4 KPI cards with sparklines at the top of every page, donut charts nobody needs, tables with no empty/error states.
- **Harm:** Looks good in screenshots but does not serve what users do daily; hides the main work (processing orders, filtering, bulk actions).
- **Exception:** The brief asks for tracking real metrics and the user is a decision-maker who needs an overview — the KPIs must be metrics from the brief, not invented.
