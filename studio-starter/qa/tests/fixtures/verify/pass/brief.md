# Brief · fixture-shop

## 1. Summary
Synthetic fixture brief for a made-up bakery site. Two pages are in scope.

## 2. Business goals
- Get more pre-orders.

## 3. Users and what they need to do
| Group | Context | Jobs | Worries |
|---|---|---|---|
| Neighbours | Phone, evening | Order a cake | Price |

## 4. Requirements
| Level | Requirement | Source |
|---|---|---|
| must | Home page with pre-order button | input |
| must | Menu page with prices | input |
| should | Opening hours in the footer | assumption A1 |

## 5. Constraints
Next.js, no photos yet.

## 6. Site language
English (US).

## 7. Current state
Not applicable: no old site.

## 8. Sitemap and page inventory
| Page | Priority | Page goal | Primary action | Planned sections | In build scope |
|---|---|---|---|---|---|
| `/` Home | P0 | Explain and convert | Pre-order a cake | Hero, Menu teaser | yes |
| `/menu` Menu | P1 | Show prices | ? | Menu list | yes |
| `/about` About | P2 | Story | — | Story | no |

## 9. States to design
Form states: error, success, submitting.

## 10. Classification
| Dimension | Value |
|---|---|
| Business type | `service_business` |

## 11. Assumptions
| # | Assumption | If wrong |
|---|---|---|
| A1 | Hours are not published | Add hours section |

## 12. Questions for the client
| # | Question | Why it matters | Default |
|---|---|---|---|
| Q1 | What is on the menu page and is there online payment? | Decides the primary action of the Menu page | Show the price list only |
