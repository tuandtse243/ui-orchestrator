# AI UI Design System

## Xây dựng bộ Skills để AI thiết kế website có gu, không bị AI Slop

> **Tài liệu handover / discussion brief**\
> Mục đích: chuyển giao toàn bộ định hướng, workflow, kiến trúc
> agents/skills, research strategy, quality system và các quyết định còn
> mở để tiếp tục thảo luận và thiết kế trực tiếp với Claude.

------------------------------------------------------------------------

## 1. Executive Summary

### 1.1. Tầm nhìn

Xây dựng một **AI UI Design System** có khả năng tiếp nhận yêu cầu từ
khách hàng, phân tích business và UX, nghiên cứu design references, hình
thành visual direction, thiết kế UI nhất quán, tạo prototype, kiểm tra
chất lượng và cải thiện thiết kế thông qua feedback loop.

Mục tiêu không phải chỉ tạo ra giao diện "đẹp" theo cảm tính hoặc sinh
code nhanh. Mục tiêu là tạo ra một hệ thống AI có quy trình ra quyết
định thiết kế rõ ràng, biết nghiên cứu, biết chọn lọc, biết sáng tạo,
biết tự critique và có thể giải thích tại sao một quyết định thiết kế
phù hợp với project.

### 1.2. Kết quả mong muốn

Hệ thống cần có khả năng:

1.  Nhận nhiều dạng đầu vào: idea, PRD, project brief/JD, existing
    website, Figma, screenshot hoặc existing codebase.
2.  Phân tích business goals, target users, user problems, requirements
    và constraints.
3.  Phân loại project theo các dimensions của website.
4.  Nghiên cứu đối thủ, design references, UX patterns, visual trends và
    interaction ideas.
5.  Phân tích reference thay vì chỉ thu thập screenshot.
6.  Tổng hợp nhiều nguồn cảm hứng để tạo concept mới, không sao chép một
    website cụ thể.
7.  Đưa ra nhiều visual directions và giải thích trade-offs.
8.  Thiết kế sitemap, user flows, wireframes, page compositions và
    design system.
9.  Tạo UI responsive, có visual identity rõ ràng và tránh các pattern
    generic.
10. Thiết kế motion/interaction có chủ đích.
11. Dùng browser/screenshot để kiểm tra UI thực tế.
12. Phát hiện AI Slop, critique, sửa và lặp lại đến khi đạt quality
    gate.
13. Lưu design decisions và lessons learned theo project; chỉ đưa kiến
    thức phù hợp vào thư viện dùng chung sau khi chọn lọc.

### 1.3. Nguyên tắc cốt lõi

-   **Research before design:** Không nhảy thẳng từ brief sang UI.
-   **Intentional design:** Mọi lựa chọn về layout, typography, color,
    imagery và motion phải có lý do.
-   **Original synthesis, not copying:** Reference dùng để học nguyên
    tắc và pattern, không sao chép nguyên trạng.
-   **Business and UX first:** Creative không được làm hỏng usability
    hoặc business goals.
-   **Consistency without repetition:** Design system phải nhất quán,
    nhưng không khiến mọi section có cùng một layout.
-   **Visual feedback over self-claims:** Không chấp nhận câu "UI looks
    great" nếu không có screenshot/evidence.
-   **Project-scoped knowledge:** Mỗi project có context và design
    decisions riêng.
-   **Human approval at key gates:** Người dùng xác nhận analysis và
    visual direction; các bước sau có thể tự động chạy theo workflow đã
    thống nhất.

------------------------------------------------------------------------

## 2. Website Classification Framework

Sử dụng 4 dimensions độc lập để phân loại mỗi project. Các dimensions
không loại trừ lẫn nhau; một website có thể kết hợp nhiều giá trị trong
cùng một dimension.

### Dimension 1 --- Business Type

**Website phục vụ mục đích gì?**

-   SaaS
-   E-commerce
-   Corporate
-   Portfolio
-   Agency
-   Restaurant / Hospitality
-   Real Estate
-   Blog / Publishing
-   Marketplace
-   Booking / Reservation
-   Community / Social Network
-   Education / LMS
-   Documentation / Developer Portal
-   Job / Recruitment Portal
-   Financial / Banking
-   Healthcare
-   Travel / Tourism
-   Event / Campaign / Microsite
-   Government / Non-profit
-   Personal brand

### Dimension 2 --- Design Style

**Website trông như thế nào?**

-   Creative
-   Standard
-   Minimal
-   Editorial
-   Brutalist / Neo-Brutalist
-   Luxury
-   Experimental
-   Swiss / International
-   Corporate Minimal
-   Retro / Vintage / Y2K
-   Playful
-   Organic / Natural
-   Futuristic / Cyberpunk
-   Glassmorphism
-   Other project-specific directions

Các style có thể được kết hợp. Ví dụ: Editorial + Luxury; Minimal +
Swiss; Creative + Brutalist.

### Dimension 3 --- Experience

**Website hoạt động / tương tác ra sao?**

-   Static
-   Interactive
-   Motion-driven
-   Immersive
-   3D / WebGL
-   Data-driven
-   Story-driven / Scrollytelling
-   Product-led / Demo-driven
-   Gamified
-   Conversational

Không mặc định mọi website creative đều cần 3D hoặc animation phức tạp.
Experience phải phục vụ mục tiêu và audience.

### Dimension 4 --- Architecture

**Website được xây dựng như thế nào?**

-   Static
-   CMS-driven
-   SSR
-   SPA
-   Fullstack
-   E-commerce
-   Multi-tenant
-   Headless CMS
-   Hybrid rendering
-   PWA

Architecture ảnh hưởng đến constraints và khả năng implement, nhưng
không nên quyết định visual direction một cách máy móc.

### Cross-cutting layer --- Design Quality Constraints

Áp dụng xuyên suốt cả 4 dimensions:

-   Accessibility / WCAG considerations
-   Responsive requirements
-   Performance budget
-   Brand guidelines
-   Content requirements
-   Conversion / business requirements
-   SEO requirements
-   Browser/device support
-   Localization / internationalization
-   Technical limitations
-   Existing design system / legacy constraints

### Ví dụ phân loại

**Project: AI Personalized Skincare Store**

  Dimension       Classification
  --------------- -------------------------------------------------
  Business Type   E-commerce / Beauty
  Design Style    Creative + Editorial + Luxury
  Experience      Interactive + Motion-driven + Data-driven
  Architecture    Fullstack + SSR + CMS
  Main goal       Product discovery, personalization, purchase
  Constraints     Responsive, accessible, performant, trustworthy

------------------------------------------------------------------------

## 3. End-to-End Website Design Workflow

Đề xuất 8 stages. Mỗi stage phải có input, activities, outputs,
acceptance criteria và quality gate. Không nên yêu cầu AI thực hiện toàn
bộ workflow trong một prompt duy nhất.

``` text
Client Input
    |
    v
01. Client Intake & Discovery
    |
    v
02. Product & UX Analysis
    |
    v
[Human Approval: Analysis]
    |
    v
03. Design Intelligence Research
    |
    v
04. Creative / Visual Strategy
    |
    v
[Human Approval: Visual Direction]
    |
    v
05. Information Architecture & Wireframes
    |
    v
06. UI Design & Design System
    |
    v
07. Prototype & Interaction Design
    |
    v
08. Design QA & Refinement
    |
    v
Approved Design / Handoff
```

### Stage 01 --- Client Intake & Discovery

**Mục tiêu:** Chuyển đầu vào chưa có cấu trúc thành project brief rõ
ràng.

#### Supported inputs

-   Idea / rough description
-   PRD
-   Project brief / Upwork JD
-   Existing website URL
-   Existing product / application
-   Figma file or design screenshots
-   Existing codebase
-   Brand guidelines / assets
-   Competitor URLs
-   User-provided references

#### AI activities

1.  Extract và chuẩn hóa requirements.
2.  Xác định business model và business objectives.
3.  Xác định target audience và user segments.
4.  Xác định user problems / jobs to be done nếu có đủ dữ liệu.
5.  Phân biệt must-have, should-have, nice-to-have.
6.  Xác định pages, features và expected deliverables đã biết.
7.  Xác định constraints: brand, content, technical, timeline,
    accessibility, performance.
8.  Phát hiện mâu thuẫn, assumptions và missing information.
9.  Phân loại website theo 4 dimensions.
10. Đưa ra các câu hỏi cần làm rõ; không hỏi những thông tin đã có.

#### Outputs

``` text
outputs/
└── 01-discovery/
    ├── project-brief.md
    ├── business-goals.md
    ├── target-users.md
    ├── requirements.md
    ├── website-classification.md
    ├── constraints.md
    ├── assumptions.md
    └── open-questions.md
```

#### Quality gate

-   AI có hiểu đúng business và sản phẩm không?
-   Target audience có được mô tả đủ rõ không?
-   Business goals và user goals có bị nhầm lẫn không?
-   Requirements có mâu thuẫn hoặc thiếu thông tin quan trọng không?
-   Website classification có hợp lý không?
-   Các assumptions có được đánh dấu rõ ràng không?

**Human checkpoint #1:** Người dùng review và xác nhận analysis. Đây là
checkpoint bắt buộc trước khi tự động đi tiếp.

### Stage 02 --- Product & UX Analysis

**Mục tiêu:** Suy nghĩ như Product Designer trước khi quyết định visual
design.

#### AI activities

-   Business model analysis
-   User/persona analysis
-   User problems and needs
-   User journey mapping
-   Task flows / user flows
-   Information architecture
-   Sitemap
-   Page inventory
-   Content hierarchy
-   Primary and secondary actions
-   Conversion goals
-   Application states nếu có: loading, empty, error, success, disabled
-   Functional requirements per page
-   UX risks and assumptions

#### Phân biệt website marketing và product application

Marketing website thường tập trung vào: - Value proposition -
Product/service explanation - Benefits and proof - Lead generation /
conversion - Pricing / contact / demo

Product application thường tập trung vào: - Tasks and workflows -
Navigation / information architecture - Data density - Permissions /
roles - Forms and validation - Empty/loading/error/success states -
Repeated daily use and efficiency

E-commerce thường có cả marketing/product discovery và transactional
flows: listing, product detail, cart, checkout, account, order tracking.

#### Outputs

``` text
outputs/
└── 02-product-ux/
    ├── user-personas.md
    ├── user-needs.md
    ├── user-journeys.md
    ├── user-flows.md
    ├── sitemap.md
    ├── page-inventory.md
    ├── content-requirements.md
    ├── functional-requirements.md
    └── ux-risks.md
```

#### Quality gate

-   Mỗi page có objective rõ ràng không?
-   Primary user action đã xác định chưa?
-   User flow có missing/ambiguous steps không?
-   Sitemap có phản ánh đúng scope không?
-   Content hierarchy có hỗ trợ task của người dùng không?
-   Các states quan trọng đã được tính đến chưa?

### Stage 03 --- Design Intelligence Research

**Mục tiêu:** Research Agent tìm, quan sát, phân tích và tổng hợp design
intelligence phù hợp với project.

Đây là một capability trọng tâm và nên được thiết kế như một
agent/workstream chuyên biệt, không chỉ là một bước search hình ảnh.

#### Research sources

**A. Award-winning / creative websites** - Awwwards ---
https://www.awwwards.com/ - The FWA --- https://thefwa.com/ - CSS Design
Awards --- https://www.cssdesignawards.com/ - Recent ---
https://recent.design/

Dùng cho art direction, creative layout, motion, interaction, visual
storytelling.

**B. Real product UI / UX patterns** - Mobbin --- https://mobbin.com/ -
Refero --- https://refero.design/ - Page Flows ---
https://pageflows.com/ - Screens Design ---
https://www.screensdesign.com/

Dùng cho real screens, product flows, components, UX patterns.

**C. Visual exploration** - Dribbble --- https://dribbble.com/ - Behance
--- https://www.behance.net/ - Pinterest ---
https://www.pinterest.com/ - Are.na --- https://www.are.na/

Dùng cho composition, typography, color, illustration, visual concepts.
Dribbble shots cần được xem là visual inspiration, không mặc định là
production-ready UX.

**D. Landing page / marketing** - Land-book --- https://land-book.com/ -
Lapa Ninja --- https://www.lapa.ninja/ - One Page Love ---
https://www.onepagelove.com/ - Landingfolio ---
https://www.landingfolio.com/

Dùng cho page structure, hero, CTA, pricing, conversion patterns.

**E. Design fundamentals** - Typewolf --- https://www.typewolf.com/ -
Fonts In Use --- https://fontsinuse.com/ - Refactoring UI ---
https://www.refactoringui.com/ - Design Systems ---
https://www.designsystems.com/

Dùng cho typography, visual principles, practical UI design và design
systems.

#### Research queries phải được phân rã theo chủ đề

Ví dụ brief: "Premium skincare e-commerce with AI personalization".

Không chỉ tìm `skincare website design`. Hãy tìm theo nhiều hướng:

  -----------------------------------------------------------------------
  Topic                               Example query
  ----------------------------------- -----------------------------------
  Industry                            Premium skincare ecommerce website

  Art direction                       Luxury beauty editorial design

  Typography                          Editorial serif typography website

  Layout                              Asymmetric ecommerce homepage

  Product UX                          Skincare product detail page UX

  Interaction                         Interactive skincare product
                                      discovery

  Mobile                              Premium mobile ecommerce UI

  Motion                              Subtle scroll animation beauty
                                      website

  Cross-industry inspiration          Luxury fashion, architecture,
                                      editorial magazine, digital art
  -----------------------------------------------------------------------

Research nên kết hợp: - Direct industry references. - Adjacent-industry
references. - Fundamental design references. - Product UX references. -
Unconventional / unexpected references.

#### Research Agent pipeline

``` text
Project Context
      |
      v
Source Discovery
      |
      v
Reference Collection
      |
      v
Browser / Screenshot Inspection
      |
      v
Visual & UX Analysis
      |
      v
Pattern Extraction
      |
      v
Quality / Relevance Evaluation
      |
      v
Cross-reference Synthesis
      |
      v
Design Intelligence Report
      |
      v
Reference Library
```

#### Bốn capabilities của Research Agent

1.  **Researcher**
    -   Tìm kiếm references theo project context.
    -   Search nhiều nguồn và nhiều query angles.
    -   Thu thập URL, title, source, screenshots và metadata nếu truy
        cập được.
2.  **Visual Analyst**
    -   Quan sát screenshot hoặc live website.
    -   Phân tích composition, hierarchy, typography, color, imagery,
        spacing, interaction, motion.
    -   Phân biệt visual concept với production UX.
    -   Ghi rõ phần nào đã quan sát trực tiếp và phần nào chỉ suy luận.
3.  **Design Strategist**
    -   Đánh giá reference theo relevance và quality.
    -   Tìm similarities, differences, clichés và opportunities.
    -   Kết hợp nguyên tắc từ nhiều nguồn để đề xuất concept mới.
    -   Không sao chép nguyên layout/branding/assets của reference.
4.  **Design Librarian**
    -   Lưu references và metadata.
    -   Gắn tags theo business, industry, style, experience, page type,
        pattern.
    -   Hỗ trợ tìm lại references.
    -   Lưu source URL và thời điểm thu thập.
    -   Phân biệt project-specific references và reusable knowledge.

Ban đầu có thể triển khai 1 Research Agent với 4 capabilities thay vì 4
agents riêng để giảm orchestration overhead.

#### Design DNA --- không chỉ lưu screenshot

Mỗi reference nên có record có cấu trúc:

``` yaml
reference:
  name: "Editorial Skincare Concept"
  source: "Awwwards"
  url: "https://example.com"
  captured_at: "YYYY-MM-DD"

  classification:
    business: "ecommerce"
    industry: "beauty"
    style:
      - editorial
      - luxury
    experience:
      - motion-driven
    page_types:
      - homepage
      - product-detail

  design_dna:
    composition: "asymmetric editorial grid"
    typography: "oversized serif + neutral sans"
    color: "warm ivory and muted brown"
    imagery: "macro skincare photography"
    hierarchy: "product imagery as visual anchor"
    motion: "restrained reveal transitions"
    interaction: "clear product discovery"

  useful_for:
    - homepage-hero
    - product-storytelling
    - editorial-layout

  limitations:
    - "Not necessarily suitable for dense product listing"

  analysis:
    observed_facts: []
    interpretations: []
    confidence: "medium"

  provenance:
    screenshot_path: ""
    notes_path: ""
```

Các giá trị trên chỉ minh họa schema, không phải đánh giá một website có
thật.

#### Reference evaluation

Có thể đánh giá từng reference theo các tiêu chí: - Relevance to
project - Visual quality - Originality - UX quality - Pattern
usefulness - Feasibility - Technical relevance - Evidence confidence

Không nên để AI tạo ra điểm số giả chính xác nếu không có rubric và
evidence. Điểm số phải đi kèm lý do.

#### Research Agent outputs

``` text
outputs/
└── 03-research/
    ├── research-plan.md
    ├── source-log.md
    ├── reference-gallery.md
    ├── reference-analysis/
    │   ├── reference-01.md
    │   └── reference-02.md
    ├── extracted-patterns.md
    ├── anti-patterns.md
    ├── design-opportunities.md
    └── design-intelligence-report.md
```

#### Research limitations and ethics

-   Không giả định mọi website/platform đều có public API.
-   Không bypass login, paywall, access controls hoặc scraping
    restrictions.
-   Tôn trọng terms of service, robots policies và quyền sở hữu nội
    dung.
-   Nếu không truy cập được nguồn, ghi rõ limitation; không bịa nội
    dung.
-   Không lưu hoặc tái sử dụng asset có bản quyền như thể thuộc project.
-   Dùng references để học design principles, không clone nguyên
    website.
-   Với nguồn như Mobbin/Pinterest/Dribbble, sử dụng quyền truy cập và
    phương thức phù hợp.

#### GitHub repositories / resources cần nghiên cứu

-   MengTo Skills --- https://github.com/MengTo/skills
    -   Đáng nghiên cứu các workflow về UI inspiration, screenshot
        capture và chuyển visual reference thành prompts.
-   Awwwards MCP --- https://github.com/dmitrysyzonenko/awwwards-mcp
    -   Nghiên cứu khả năng tìm kiếm, capture, phân tích website và
        motion-related workflows; cần kiểm tra trạng thái, khả năng truy
        cập và schema thực tế trước khi tích hợp.
-   Anti-Slop Atlas --- https://github.com/phcodesage/anti-slop-atlas
    -   Tham khảo cách tổ chức resources, tools và workflows chống
        generic UI; cần audit từng thành phần trước khi adopt.
-   DesignSkills --- https://github.com/deepakkapse/DesignSkills
    -   Tham khảo cấu trúc skills và design-related workflows.
-   Anthropic Skills --- https://github.com/anthropics/skills
    -   Tham khảo skill structure, instruction writing và reusable
        workflows.

Các repository trên là candidates để research, không mặc định tất cả đều
chất lượng, được duy trì hoặc tương thích trực tiếp với hệ thống cuối
cùng.

### Stage 04 --- Creative / Visual Strategy

**Mục tiêu:** Chuyển research thành một visual direction có bản sắc
riêng.

Không nên chọn một reference rồi copy. AI cần tạo 2--3 directions đủ
khác biệt để người dùng hiểu được trade-offs.

#### Mỗi direction phải có

-   Concept name
-   Creative rationale
-   Brand personality
-   Target emotional response
-   Moodboard / visual references
-   Typography direction
-   Color palette
-   Image / illustration direction
-   Composition and layout principles
-   Interaction principles
-   Motion philosophy
-   Example hero / key section
-   Strengths and weaknesses
-   Business and UX alignment
-   Risks and implementation complexity

#### Ví dụ directions cho skincare e-commerce

**A. Organic Luxury** - Natural, warm, elegant, editorial. - Tập trung
photography, whitespace và typography tinh tế.

**B. Clinical Future** - Scientific, precise, futuristic, data-driven. -
Tập trung personalization, ingredient data và product visualization.

**C. Playful Science** - Expressive, colorful, youthful, interactive. -
Tập trung approachable education và discovery.

**D. Editorial Ritual** - Magazine-inspired, photography-led,
storytelling. - Tập trung brand narrative và content composition.

Đây là concept directions minh họa, không phải các design đã được xác
minh từ thương hiệu cụ thể.

#### Human checkpoint #2

Người dùng chọn hoặc kết hợp direction trước khi wireframe/UI generation
tiếp tục.

### Stage 05 --- Information Architecture & Wireframes

**Mục tiêu:** Xác định cấu trúc từng page trước khi polish visual.

#### Activities

-   Finalize sitemap.
-   Finalize page inventory.
-   Prioritize pages: P0 / P1 / P2.
-   Define objective và primary action của từng page.
-   Define section structure.
-   Define content hierarchy.
-   Map components và page-specific patterns.
-   Define responsive behavior.
-   Define application states nếu phù hợp.
-   Create low-fidelity wireframes.

#### Ví dụ page inventory --- E-commerce

  Page              Priority   Complexity
  ----------------- ---------- ------------
  Homepage          P0         High
  Product Listing   P0         Medium
  Product Detail    P0         High
  Cart              P0         Medium
  Checkout          P0         High
  About             P1         Low
  Blog              P2         Medium
  Account           P1         Medium

#### Outputs

``` text
outputs/
└── 05-ia-wireframes/
    ├── sitemap.md
    ├── page-inventory.md
    ├── page-objectives.md
    ├── homepage-wireframe.md
    ├── key-page-wireframes.md
    ├── component-requirements.md
    └── responsive-strategy.md
```

#### Quality gate

-   Mỗi page có objective và primary action rõ ràng.
-   Content hierarchy hợp lý.
-   Các user flows được hỗ trợ.
-   Không thiếu critical states.
-   Không có section chỉ tồn tại để lấp đầy trang.
-   Layout đáp ứng content thực tế, không chỉ placeholder.

### Stage 06 --- UI Design & Design System

**Mục tiêu:** Chuyển visual direction và wireframes thành UI system có
thể áp dụng nhất quán.

#### A. Foundations

-   Color system
-   Typography system
-   Spacing scale
-   Grid and container system
-   Border radius
-   Shadows / elevation
-   Iconography
-   Image treatment
-   Responsive breakpoints
-   Motion tokens nếu cần

#### B. Components

-   Navigation
-   Buttons
-   Links
-   Cards
-   Forms
-   Inputs
-   Modals
-   Tabs
-   Tables
-   Product cards
-   Headers / Footers
-   Reusable section patterns

#### C. Page composition

Phải phân biệt: - Component consistency: các component có behavior và
visual rules nhất quán. - Layout repetition: lặp lại cùng một
composition cho mọi section.

Hệ thống phải đảm bảo consistency nhưng vẫn cho phép mỗi section có
composition phù hợp với nội dung và mục đích.

#### D. Content and assets

-   Ưu tiên content thật hoặc content được brief rõ.
-   Tránh placeholder text lặp lại.
-   Không dùng random stock imagery không phù hợp brand.
-   Xác định image aspect ratios, crop, treatment và art direction.
-   Không tạo fake logos, testimonials, statistics hoặc product claims.

#### Outputs

``` text
outputs/
└── 06-ui-design/
    ├── design-direction-final.md
    ├── design-tokens.md
    ├── typography.md
    ├── color-system.md
    ├── grid-and-spacing.md
    ├── component-inventory.md
    ├── component-specifications.md
    ├── layout-rules.md
    ├── responsive-rules.md
    └── design-system.md
```

### Stage 07 --- Prototype & Interaction Design

**Mục tiêu:** Thiết kế interaction và motion như một phần của trải
nghiệm, không phải hiệu ứng thêm vào sau cùng.

#### Interaction categories

-   Navigation interactions
-   Hover / focus states
-   Micro-interactions
-   Form feedback
-   Product interactions
-   Scroll-driven interactions
-   Page transitions
-   Interactive storytelling
-   3D / WebGL interactions nếu thực sự cần

#### Motion specification

  Element           Trigger       Animation          Purpose
  ----------------- ------------- ------------------ ---------------------
  Hero title        Page load     Stagger reveal     Establish hierarchy
  Product image     Scroll        Subtle parallax    Visual depth
  Product card      Hover         Image transition   Product exploration
  Navigation        Hover/focus   Underline reveal   Feedback
  Page transition   Navigation    Mask transition    Continuity

Mỗi animation cần mô tả: - Trigger - Duration - Delay / stagger -
Easing - Direction / distance - Performance considerations -
Reduced-motion fallback - Purpose

Không phải website nào cũng cần GSAP, Three.js hoặc WebGL. Chọn giải
pháp nhẹ nhất đáp ứng experience.

#### Outputs

``` text
outputs/
└── 07-prototype/
    ├── interaction-map.md
    ├── motion-principles.md
    ├── motion-specification.md
    ├── interaction-states.md
    └── prototype-review.md
```

### Stage 08 --- Design QA & Refinement

**Mục tiêu:** Đánh giá UI bằng evidence và cải thiện thông qua vòng lặp.

#### QA dimensions

1.  Visual QA --- typography, colors, spacing, alignment, composition,
    imagery.
2.  UX QA --- navigation, hierarchy, usability, task completion,
    conversion.
3.  Responsive QA --- desktop, tablet, mobile, overflow and touch
    behavior.
4.  Interaction QA --- hover, focus, transitions, animations, forms and
    states.
5.  Consistency QA --- tokens, components, spacing, visual language.
6.  Accessibility QA --- contrast, keyboard, focus, semantics, reduced
    motion.
7.  Performance QA --- image weight, layout shift, animation
    performance, loading.

#### Feedback loop

``` text
Render / Run in Browser
        |
        v
Capture Screenshots
        |
        v
Inspect Full Page + Key Sections
        |
        v
Compare Against Brief, Direction and Design Rules
        |
        v
Identify Issues + Evidence
        |
        v
Prioritize by Severity and Impact
        |
        v
Fix
        |
        v
Capture Again
        |
        +------> Repeat until quality gate passes
```

#### Outputs

``` text
outputs/
└── 08-qa/
    ├── visual-qa-report.md
    ├── ux-qa-report.md
    ├── responsive-qa-report.md
    ├── accessibility-report.md
    ├── consistency-report.md
    ├── issue-priorities.md
    └── final-design-review.md
```

------------------------------------------------------------------------

## 4. Skill Architecture

Không nên tạo một skill cho mỗi task nhỏ. Skills nên đại diện cho
reusable capabilities; workflow/orchestrator quyết định thứ tự và điều
kiện kích hoạt.

Đề xuất 3 nhóm skills.

### 4.1. Core Design Skills

  -----------------------------------------------------------------------
  Skill                               Responsibility
  ----------------------------------- -----------------------------------
  `design-intake`                     Phân tích và chuẩn hóa client
                                      requirements

  `product-ux-analysis`               Business, users, journeys, flows,
                                      sitemap, IA

  `design-direction`                  Hình thành và lựa chọn visual
                                      directions

  `ui-design-system`                  Tokens, typography, colors,
                                      components, rules

  `page-composition`                  Layout và section composition

  `responsive-design`                 Responsive behavior và breakpoints

  `design-critique`                   Critique thiết kế theo principles
                                      và evidence
  -----------------------------------------------------------------------

### 4.2. Specialized Design Skills

Kích hoạt theo project classification.

  -----------------------------------------------------------------------
  Skill                               When to use
  ----------------------------------- -----------------------------------
  `creative-art-direction`            Creative agency, portfolio,
                                      experimental brand

  `marketing-landing-page`            SaaS marketing, lead generation,
                                      campaign

  `ecommerce-ui`                      E-commerce, product discovery,
                                      checkout

  `dashboard-ui`                      Admin, analytics, SaaS application

  `editorial-design`                  Magazine, publishing, content-led
                                      website

  `motion-design`                     Motion-driven experience

  `interaction-design`                Complex interactions

  `immersive-3d-design`               Three.js, R3F, WebGL

  `accessibility-design`              Accessibility requirements
  -----------------------------------------------------------------------

### 4.3. Design Intelligence & Quality Skills

  Skill                         Responsibility
  ----------------------------- ----------------------------------------------
  `design-research`             Tìm và phân tích references
  `design-pattern-extraction`   Trích xuất patterns từ reference
  `design-synthesis`            Tổng hợp patterns thành concept mới
  `anti-slop-design`            Phát hiện generic patterns và thiếu chủ đích
  `visual-qa`                   Screenshot-based visual inspection
  `design-consistency-audit`    Audit consistency toàn website
  `design-memory`               Quản lý decisions và reusable lessons

### 4.4. Proposed project structure

``` text
.ai/
├── agents/
│   ├── design-orchestrator.md
│   ├── design-research-agent.md
│   ├── product-ux-agent.md
│   ├── visual-design-agent.md
│   └── design-qa-agent.md
│
├── skills/
│   ├── core/
│   │   ├── design-intake/
│   │   │   └── SKILL.md
│   │   ├── product-ux-analysis/
│   │   │   └── SKILL.md
│   │   ├── design-direction/
│   │   │   └── SKILL.md
│   │   ├── ui-design-system/
│   │   │   └── SKILL.md
│   │   ├── page-composition/
│   │   │   └── SKILL.md
│   │   ├── responsive-design/
│   │   │   └── SKILL.md
│   │   └── design-critique/
│   │       └── SKILL.md
│   │
│   ├── specialized/
│   │   ├── creative-art-direction/
│   │   ├── marketing-landing-page/
│   │   ├── ecommerce-ui/
│   │   ├── dashboard-ui/
│   │   ├── editorial-design/
│   │   ├── motion-design/
│   │   ├── interaction-design/
│   │   └── immersive-3d-design/
│   │
│   └── intelligence/
│       ├── design-research/
│       ├── design-pattern-extraction/
│       ├── design-synthesis/
│       ├── anti-slop-design/
│       ├── visual-qa/
│       └── design-consistency-audit/
│
├── knowledge/
│   ├── design-principles/
│   ├── design-patterns/
│   ├── anti-patterns/
│   ├── typography/
│   ├── color-theory/
│   ├── motion-principles/
│   └── ux-principles/
│
└── outputs/
    ├── 01-discovery/
    ├── 02-product-ux/
    ├── 03-research/
    ├── 04-visual-strategy/
    ├── 05-ia-wireframes/
    ├── 06-ui-design/
    ├── 07-prototype/
    └── 08-qa/
```

This is a conceptual architecture. Final paths and skill format should
be adapted to the chosen runtime (Claude Code, Claude Design, or another
orchestrator).

------------------------------------------------------------------------

## 5. Agent Architecture

Không nhất thiết phải tạo 8 agents cho 8 stages. Đề xuất ban đầu là 5
agents với trách nhiệm rõ ràng.

  -----------------------------------------------------------------------
  Agent                               Responsibility
  ----------------------------------- -----------------------------------
  Design Orchestrator                 Quản lý project context, workflow,
                                      dependencies, approvals và handoffs

  Research Agent                      Research, reference capture, visual
                                      analysis, pattern extraction,
                                      synthesis

  Product UX Agent                    Business analysis, user needs,
                                      journeys, flows, IA, wireframes

  Visual Design Agent                 Art direction, page composition, UI
                                      design, design system

  QA Agent                            Critique, screenshot inspection,
                                      responsive, consistency,
                                      accessibility QA
  -----------------------------------------------------------------------

### Orchestration principles

-   Orchestrator sở hữu workflow state và quyết định stage tiếp theo.
-   Agent chỉ thực hiện nhiệm vụ trong scope của mình.
-   Skills là reusable instructions/capabilities; nhiều agents có thể
    dùng chung một skill.
-   Agent outputs phải có cấu trúc và được lưu thành artifacts.
-   Agent không được tự ý thay đổi approved decisions.
-   Khi phát hiện conflict với approved direction, phải report thay vì
    âm thầm đổi.
-   Parallelize các research tasks độc lập; không parallelize các bước
    phụ thuộc vào output chưa có.
-   Ban đầu ưu tiên ít agents, giảm context overhead và complexity.

------------------------------------------------------------------------

## 6. Anti-AI-Slop System

Anti-slop không nên chỉ là một prompt kiểu "make it beautiful" hoặc danh
sách cấm gradient/card/rounded corners.

Một hệ thống chống slop cần kết hợp:

1.  Design principles.
2.  Good reference library.
3.  Anti-pattern library.
4.  Context-aware design decisions.
5.  Originality and differentiation checks.
6.  Visual critique.
7.  Screenshot feedback loop.
8.  Project-specific approved direction.

### 6.1. Anti-pattern library

Các vấn đề cần phát hiện:

-   Generic centered hero + gradient background.
-   Lặp lại cùng một card grid ở mọi section.
-   Random gradients không có brand rationale.
-   Glassmorphism dùng không có mục đích.
-   Excessive rounded corners.
-   Default typography không phù hợp brand.
-   Random decorative blobs/shapes.
-   Excessive animation.
-   Inconsistent spacing.
-   Generic stock imagery.
-   Fake testimonials, logos, statistics hoặc claims.
-   Placeholder content lặp lại.
-   Poor content hierarchy.
-   Desktop-first layout bị vỡ trên mobile.
-   Design chỉ đẹp ở hero nhưng các sections còn lại thiếu chất lượng.
-   Sao chép nguyên reference thay vì tổng hợp principles.

**Lưu ý:** Không phải gradient, card, rounded corners hay centered hero
tự thân là AI Slop. Vấn đề là thiếu chủ đích, lạm dụng và không phù hợp
context.

### 6.2. Design Critique Rubric

Proposed 100-point rubric:

  Criteria                         Weight
  ----------------------------- ---------
  Visual Hierarchy                     15
  Typography                           15
  Composition & Layout                 15
  Art Direction & Originality          15
  Color & Imagery                      10
  UX & Usability                       10
  Consistency                          10
  Responsive Design                     5
  Motion & Interaction                  5
  **Total**                       **100**

Weights cần thay đổi theo website type. Ví dụ: - Creative portfolio:
originality, art direction, composition và motion có trọng số cao hơn. -
Dashboard: usability, information hierarchy, accessibility và
consistency quan trọng hơn. - Marketing landing page: clarity, value
proposition, trust, CTA và conversion hierarchy cần được ưu tiên. -
E-commerce: product discovery, product imagery, trust, checkout
usability và responsive behavior rất quan trọng.

Proposed quality bands:

  Score      Interpretation
  ---------- --------------------------------------
  Below 70   Reject / redesign
  70--79     Needs refinement
  80--89     Good; ready for further review
  90--100    Excellent; ready for approval review

Không được để AI tự cho điểm chỉ bằng cảm tính. Mỗi score phải có
evidence, observations và actionable issues. Rubric là decision support,
không phải chân lý khách quan.

### 6.3. Visual QA tools

Candidates: - Playwright --- https://playwright.dev/ - Browser
automation, screenshots, interaction testing. - Playwright MCP ---
https://github.com/microsoft/playwright-mcp - Browser interaction cho
agent. - Chrome DevTools MCP ---
https://github.com/ChromeDevTools/chrome-devtools-mcp - Browser
inspection, debugging và performance.

Cần kiểm tra tool compatibility, maintenance, permissions và security
trước khi tích hợp.

### 6.4. Screenshot strategy

Không chỉ chụp một screenshot homepage.

Cần kiểm tra: - Full-page desktop. - Desktop viewport theo các
breakpoint chính. - Mobile viewport. - Tablet nếu thuộc scope. - Key
sections riêng lẻ. - Critical interaction states. - Hover/focus
states. - Loading/empty/error/success states nếu là application. - Long
content / overflow cases.

------------------------------------------------------------------------

## 7. Design Memory & Reference Library

### 7.1. Hybrid knowledge model

Đề xuất tách hai lớp:

**Global Design Knowledge** - General design principles. - Reusable
design patterns. - Anti-patterns. - Typography knowledge. - Color
theory. - Motion principles. - Lessons đã được kiểm chứng qua nhiều
projects.

**Project-specific Design Knowledge** - Project brief. - Selected
references. - Approved visual direction. - Project design tokens. -
Rejected concepts và lý do. - Page-specific decisions. - Constraints. -
QA findings. - Final approved outputs.

Không tự động đưa mọi project decisions vào global library. Chỉ promote
những lessons có thể tái sử dụng và đã được chọn lọc.

### 7.2. Reference library capabilities

-   Store source URL, title, source type, date captured.
-   Store screenshots/captures khi được phép.
-   Store classification tags.
-   Store Design DNA.
-   Store page type và useful patterns.
-   Store analysis confidence.
-   Search theo business, industry, style, experience, page type,
    pattern.
-   Track duplicate references.
-   Track stale/unavailable URLs.
-   Distinguish observed facts from AI interpretation.
-   Track usage rights / access limitations khi cần.

### 7.3. Design memory rules

-   Không coi mọi reference là approved.
-   Không coi một design trend là universal best practice.
-   Không promote project-specific branding thành global rule.
-   Lưu rejected decisions cùng lý do để tránh lặp lại.
-   Khi reference không còn truy cập được, giữ metadata nhưng đánh dấu
    unavailable/stale.
-   Khi AI không chắc, ghi confidence và limitation.

------------------------------------------------------------------------

## 8. Claude Design / Claude Code Workflow

Cần phân biệt design tool và implementation tool.

### Claude Design

Dùng cho: - Visual exploration. - Design concepts. - Moodboards /
directions. - Screen design. - Prototype và visual iteration. - Review
và comment trên design.

### Claude Code

Dùng cho: - Project implementation. - Frontend architecture. - Component
implementation. - Responsive styling. - Animation and interaction
implementation. - Browser QA. - Fixes và refinement.

### Proposed handoff

``` text
Approved Brief
     |
     v
Research + Visual Strategy
     |
     v
Claude Design
     |
     v
Concept / Screens / Prototype
     |
     v
Approved Design Direction
     |
     v
Claude Code
     |
     v
Implementation
     |
     v
Browser QA + Screenshot Feedback
     |
     v
Refinement
```

Không mặc định mọi project đều cần Claude Design. Có thể dùng Claude
Code trực tiếp cho project phù hợp, nhưng phải giữ các design artifacts,
quality gates và review process.

------------------------------------------------------------------------

## 9. Technical Stack & Implementation Considerations

Stack ưu tiên cho frontend implementation:

-   Next.js
-   React
-   TypeScript
-   SCSS
-   GSAP / ScrollTrigger khi cần
-   Three.js / React Three Fiber khi cần 3D
-   Playwright cho browser QA

Principles: - Semantic HTML. - Accessible interactions. - Reusable
components. - SCSS architecture và design tokens. - Responsive
implementation. - Avoid unnecessary dependencies. - Avoid animation that
harms performance or usability. - Respect `prefers-reduced-motion`. -
Optimize image formats, dimensions and loading. - Keep visual
implementation faithful to approved design direction.

Không để technical stack quyết định creative concept. Chọn technology
sau khi xác định experience requirements.

------------------------------------------------------------------------

## 10. Implementation Roadmap

Không nên tạo tất cả skills và agents ngay từ đầu. Xây dựng theo phases
để kiểm chứng chất lượng.

### Phase 1 --- Design Foundation

**Goal:** AI có thể phân tích brief, chọn direction và tạo một homepage
có chất lượng.

Initial skills: 1. `design-intake` 2. `product-ux-analysis` 3.
`design-research` 4. `design-direction` 5. `ui-design-system` 6.
`page-composition` 7. `design-critique`

Deliverable: - Một project được phân tích đầy đủ. - Research report. -
2--3 visual directions. - Một homepage. - Design critique và refinement.

### Phase 2 --- Design Intelligence

**Goal:** AI nghiên cứu có hệ thống và tạo concept từ nhiều references.

Capabilities: - Research Agent. - Browser / screenshot inspection. -
Reference Library. - Design DNA extraction. - Pattern extraction. -
Cross-industry inspiration. - Design synthesis. - Anti-pattern
library. - Source/provenance tracking.

Deliverable: - Research-driven UI generation. - Có thể truy ngược mỗi
design decision về brief, reference hoặc principle.

### Phase 3 --- Autonomous Multi-page Design

**Goal:** Thiết kế nhiều pages với consistency.

Capabilities: - Page inventory. - Multi-page composition. - Shared
design system. - Responsive generation. - Interaction specification. -
Design memory. - Automated visual QA. - Cross-page consistency audit.

Deliverable: - Multi-page website. - Responsive layouts. - Design
system. - QA reports. - Approved handoff.

### Phase 4 --- Specialized Design Tracks

Mở rộng theo project classification:

-   Creative website.
-   Marketing website.
-   E-commerce.
-   Dashboard / SaaS application.
-   Editorial.
-   Immersive / 3D.
-   Corporate / brand website.

Chỉ tạo specialized skills khi có use cases và benchmark đủ rõ.

------------------------------------------------------------------------

## 11. Benchmark & Evaluation Strategy

Để biết skills có thực sự cải thiện output hay không, cần có benchmark
thay vì chỉ dựa vào cảm giác.

### 11.1. Benchmark projects

Chọn 5--10 project briefs đại diện cho các dimensions:

1.  SaaS marketing landing page.
2.  E-commerce storefront.
3.  Creative agency portfolio.
4.  Corporate website.
5.  Dashboard / SaaS application.
6.  Editorial / publishing website.
7.  Restaurant website.
8.  Luxury brand website.
9.  Immersive / 3D experience nếu phù hợp.
10. Existing website redesign.

Không cần thực hiện tất cả ngay. Bắt đầu với 3 project có khác biệt rõ.

### 11.2. Evaluate

-   Brief comprehension.
-   UX completeness.
-   Research relevance.
-   Originality.
-   Visual hierarchy.
-   Typography.
-   Layout composition.
-   Brand alignment.
-   Component consistency.
-   Responsive quality.
-   Accessibility.
-   Performance.
-   Interaction quality.
-   Reference traceability.

### 11.3. Compare skill versions

Khi thay đổi một skill: - Giữ nguyên benchmark brief. - Giữ nguyên input
constraints. - Chạy version cũ và mới. - Chụp cùng viewport. - So sánh
rubric và issue reports. - Ghi lại cải thiện/regression.

Mục tiêu là chứng minh skill cải thiện chất lượng, không chỉ làm prompt
dài hơn.

------------------------------------------------------------------------

## 12. Proposed Initial Priorities

  Priority   Work item                            Reason
  ---------- ------------------------------------ -------------------------------
  P0         Define workflow and approval gates   Foundation
  P0         `design-intake`                      Correct project understanding
  P0         `product-ux-analysis`                UX before visual design
  P0         `design-research`                    Evidence-based references
  P0         `design-direction`                   Distinctive visual concept
  P0         `design-critique`                    Quality feedback
  P1         Research Agent + reference schema    Design intelligence
  P1         `ui-design-system`                   Consistency
  P1         `page-composition`                   Avoid repetitive layouts
  P1         `anti-slop-design`                   Generic pattern detection
  P1         Screenshot-based visual QA           Evidence-based refinement
  P2         Specialized tracks                   Project-specific quality
  P2         Global design knowledge promotion    Long-term learning
  P2         Automated multi-page workflow        Scale

------------------------------------------------------------------------

## 13. Decisions to Discuss with Claude

Các quyết định sau chưa được chốt. Claude nên phân tích trade-offs, đưa
ra recommendation và chỉ hỏi lại những gì thực sự cần thiết.

### Q1 --- Scope of the UI Design System

Hệ thống cần hỗ trợ:

-   **A. All website types:** SaaS, E-commerce, Corporate, Portfolio,
    Agency, Restaurant, Real Estate, Blog, Dashboard...
-   B. Marketing websites và landing pages.
-   C. Web applications: Dashboard, SaaS app, Admin.
-   D. Creative websites và immersive experiences.

**Initial recommendation:** A --- All website types, nhưng triển khai
theo benchmark và specialized tracks từng phase.

### Q2 --- Research Agent access

-   A. Browser automation: tự tìm, mở, chụp và phân tích website.
-   B. Browser + MCP + APIs: kết hợp các nguồn có thể truy cập.
-   C. Manual: chỉ nghiên cứu URL/reference do người dùng cung cấp.

**Initial recommendation:** B --- Browser + MCP + APIs, với
source-specific adapters và fallback khi một platform không truy cập
được.

### Q3 --- Main design tool

-   A. Claude Design → Claude Code.
-   B. Claude Code trực tiếp tạo UI bằng code.
-   C. Cả hai, lựa chọn theo project type.

**Initial recommendation:** C --- hỗ trợ cả hai. Claude Design cho
visual exploration/prototyping khi phù hợp; Claude Code cho
implementation và có thể đảm nhận UI generation ở project khác.

### Q4 --- Reference Library storage

-   A. Project-scoped: mỗi project có knowledge riêng.
-   B. Global: một thư viện dùng chung mọi project.
-   C. Hybrid: global design knowledge + project-specific references.

**Initial recommendation:** C --- Hybrid.

### Q5 --- Human approval model

Proposed: - Người dùng xác nhận sau Stage 01 --- Client Intake &
Analysis. - Người dùng xác nhận visual direction sau Stage 04. - Các
stages còn lại tự động tiếp tục theo workflow. - Người dùng có thể
interrupt/revise ở bất kỳ thời điểm nào. - AI không tự ý thay đổi
approved decisions.

### Q6 --- Initial benchmark project

Chọn project đầu tiên để kiểm chứng toàn bộ workflow. Candidate: - AI
Personalized Skincare Store. - SaaS Marketing Website. - Creative Agency
Portfolio. - Dashboard / Admin Application.

**Initial recommendation:** AI Personalized Skincare Store vì có thể
kiểm tra branding, e-commerce UX, product discovery, content,
interaction, responsive và visual differentiation.

------------------------------------------------------------------------

## 14. Instructions for Claude --- How to Continue This Discussion

Hãy đóng vai **Lead Product Designer, Creative Director, Design Systems
Architect và AI Agent Workflow Architect**.

Đọc toàn bộ tài liệu này và tiếp tục thảo luận theo các nguyên tắc:

1.  Không chỉ đồng ý với đề xuất. Hãy critique các assumptions và chỉ ra
    điểm chưa hợp lý.
2.  Phân biệt rõ workflow, agent, skill, tool, knowledge base, reference
    library và output artifacts.
3.  Không tạo quá nhiều skills/agents nếu có thể giải quyết bằng một
    capability reusable.
4.  Không viết SKILL.md hàng loạt ngay lập tức. Trước tiên phải chốt
    architecture, workflow, responsibilities, inputs/outputs và quality
    gates.
5.  Đánh giá feasibility của từng research source, MCP, API và browser
    automation. Không giả định platform nào cũng truy cập được.
6.  Đưa ra implementation plan theo phases, có deliverables và
    acceptance criteria.
7.  Ưu tiên evidence-based design, screenshot-based QA và benchmark
    evaluation.
8.  Phân biệt visual inspiration với real UX patterns.
9.  Không dùng một bộ design rules cứng cho mọi website type. Design
    decisions phải phụ thuộc 4 dimensions và project constraints.
10. Không biến anti-slop thành danh sách cấm style. Mục tiêu là
    purposeful, distinctive và context-appropriate design.
11. Giữ project-scoped knowledge, chỉ promote reusable lessons sang
    global library khi có kiểm chứng.
12. Người dùng muốn xác nhận ở bước analysis và visual direction; sau đó
    AI có thể tự động tiếp tục theo workflow đã duyệt.

### Expected first response from Claude

Trước tiên: 1. Tóm tắt lại mục tiêu hệ thống để xác nhận hiểu đúng. 2.
Critique kiến trúc và workflow hiện tại. 3. Chỉ ra missing stages,
duplicated responsibilities và technical risks. 4. Đề xuất architecture
tối ưu hơn nếu cần. 5. Đưa ra các quyết định cần chốt, ưu tiên những
quyết định ảnh hưởng lớn nhất. 6. Chưa tạo hàng loạt skills hoặc code
cho đến khi architecture được thống nhất.

------------------------------------------------------------------------

## 15. Key Principle

> **The goal is not to make AI generate beautiful interfaces. The goal
> is to build an AI design system that understands context, develops
> taste through evidence, makes intentional design decisions, creates
> distinctive experiences, and continuously improves through visual
> feedback.**

Thiết kế tốt không đến từ một prompt thần kỳ. Nó đến từ một quy trình
tốt, kiến thức tốt, reference tốt, khả năng synthesis, critique và vòng
lặp kiểm chứng chất lượng.
