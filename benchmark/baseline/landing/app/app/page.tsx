import TrialForm from "./components/TrialForm";

/* ---------- Small inline icons (decorative) ---------- */

type IconProps = { className?: string };

function IconCalendar({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
      <path d="M9 14.5l2 2 4-4" />
    </svg>
  );
}

function IconMessage({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17h0A2.5 2.5 0 0 1 4 14.5z" />
      <path d="M8.5 9h7M8.5 12.5h4.5" />
    </svg>
  );
}

function IconRefill({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </svg>
  );
}

function IconCheck({ className }: IconProps) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 10.5l3.5 3.5 7.5-8" />
    </svg>
  );
}

function Logo() {
  return (
    <a href="#top" className="logo" aria-label="Chairside home">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--teal-700)" />
        <path
          d="M10.5 9.5c-1.7 0-3 1.5-3 3.6 0 2.3 1 3.7 1.6 6 .5 2 .8 3.9 2 3.9 1.4 0 1.4-3.4 2.4-4.8.4-.6 1-.9 1.5-.9h2c.5 0 1.1.3 1.5.9 1 1.4 1 4.8 2.4 4.8 1.2 0 1.5-1.9 2-3.9.6-2.3 1.6-3.7 1.6-6 0-2.1-1.3-3.6-3-3.6-2 0-3 1.2-5.5 1.2s-3.5-1.2-5.5-1.2z"
          fill="var(--cream-50)"
        />
      </svg>
      <span>Chairside</span>
    </a>
  );
}

/* ---------- Content ---------- */

const steps = [
  {
    title: "Connect your calendar",
    body: "Link the calendar your front desk already uses. Your existing appointments stay exactly where they are — nothing to re-enter.",
  },
  {
    title: "Share your booking link",
    body: "Add it to your website, Google listing, or voicemail greeting. Patients pick an open time; it lands on your calendar.",
  },
  {
    title: "Let reminders do the chasing",
    body: "Patients get a text and email before each visit. Cancellations open the slot to your waitlist automatically.",
  },
];

const faqs = [
  {
    q: "Do I have to stop using my current calendar or practice software?",
    a: "No. Chairside syncs with the calendar you already use, so your team keeps working the way they do today. Online bookings show up there, and changes you make there are respected when patients book.",
  },
  {
    q: "How long does it take to get set up?",
    a: "Most of setup is connecting your calendar and choosing your appointment types and office hours. You don't need IT help, and if you get stuck, a real person will help you finish.",
  },
  {
    q: "What do the reminders say? Can I change them?",
    a: "Reminders include your office name, the appointment date and time, and a simple way to confirm or ask to reschedule. You can edit the wording and choose when they go out.",
  },
  {
    q: "How does the waitlist work?",
    a: "Patients who want an earlier visit can join your waitlist. When an appointment is cancelled, Chairside offers the open slot to people on the list. The first person to accept is booked, and your calendar updates.",
  },
  {
    q: "What happens after the 14-day free trial?",
    a: "If you decide to keep Chairside, it's $79 per month for each location. There's no setup fee, and you're billed month to month. If it isn't right for you, cancel before the trial ends and you won't be billed.",
  },
  {
    q: "We have two offices. How is that priced?",
    a: "Pricing is per location: $79 per month for each office. Each location gets its own booking link, reminders and waitlist.",
  },
  {
    q: "Is patient information kept private?",
    a: "Protecting patient information is a core requirement for us. Reminders are kept to the essentials — no treatment details. Ask us for our current security and privacy documentation before you sign up.",
  },
];

const included = [
  "Online booking that syncs with your calendar",
  "Automatic text and email reminders",
  "Waitlist that fills cancelled slots",
  "Every feature, for every location",
  "No setup fee, billed monthly",
];

/* ---------- Page ---------- */

export default function Home() {
  return (
    <>
      <header className="site-header" id="top">
        <div className="container site-header__inner">
          <Logo />
          <nav aria-label="Primary" className="site-nav">
            <ul>
              <li><a href="#how-it-works">How it works</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </nav>
          <a href="#start" className="btn btn--primary btn--sm">Start free trial</a>
        </div>
      </header>

      <main id="main">
        {/* Hero */}
        <section className="hero" aria-labelledby="hero-title">
          <div className="container hero__grid">
            <div className="hero__copy">
              <p className="eyebrow">For independent dental offices</p>
              <h1 id="hero-title">
                Fewer no-shows. <span className="hl">Fuller chairs.</span> Less time on the phone.
              </h1>
              <p className="lead">
                Chairside sends patients friendly reminders, lets them book online, and offers
                cancelled slots to your waitlist — automatically. Built for 1–5 chair practices,
                not for IT departments.
              </p>
              <div className="hero__actions">
                <a href="#start" className="btn btn--primary btn--lg">Start your 14-day free trial</a>
                <a href="#how-it-works" className="btn btn--ghost btn--lg">See how it works</a>
              </div>
              <ul className="hero__facts" aria-label="Plan details">
                <li><IconCheck className="icon-sm" /> $79/month per location</li>
                <li><IconCheck className="icon-sm" /> No setup fee</li>
                <li><IconCheck className="icon-sm" /> Cancel anytime</li>
              </ul>
            </div>

            <div
              className="hero__visual"
              role="img"
              aria-label="Example: a patient receives a text reminder and confirms her cleaning. Below, a cancelled 2:00 PM appointment is filled from the waitlist."
            >
              <div className="phone" aria-hidden="true">
                <div className="phone__bar">
                  <span className="phone__avatar">OS</span>
                  <span>
                    <strong>Oak Street Dental</strong>
                    <small>Text message</small>
                  </span>
                </div>
                <div className="bubble bubble--in">
                  Hi Maria! Reminder: your cleaning is <strong>Tue, Mar 4 at 9:30 AM</strong> with
                  Dr. Patel. Reply <strong>C</strong> to confirm or <strong>R</strong> to reschedule.
                </div>
                <div className="bubble bubble--out">C</div>
                <div className="bubble bubble--in">Thanks, Maria — you&rsquo;re confirmed. See you Tuesday!</div>
              </div>

              <div className="slot-card" aria-hidden="true">
                <p className="slot-card__label">Thursday · Chair 2</p>
                <div className="slot slot--cancel">
                  <span className="slot__time">2:00 PM</span>
                  <span className="slot__text">Cancelled by patient</span>
                </div>
                <div className="slot slot--filled">
                  <span className="slot__time">2:00 PM</span>
                  <span className="slot__text">
                    <IconRefill className="icon-xs" /> Filled from waitlist
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem */}
        <section className="section section--tint" aria-labelledby="problem-title">
          <div className="container narrow center">
            <h2 id="problem-title">Your front desk has better things to do than chase confirmations.</h2>
            <p className="lead">
              Calling down tomorrow&rsquo;s schedule. Leaving voicemails. Scrambling when a patient
              cancels at 8 AM. Chairside takes the repetitive part off your team&rsquo;s plate so
              they can focus on the patients in front of them.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="section" id="how-it-works" aria-labelledby="how-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">How it works</p>
              <h2 id="how-title">Up and running in three steps</h2>
              <p>No new hardware, no training days. If your team can use a calendar, they can use Chairside.</p>
            </div>
            <ol className="steps">
              {steps.map((s, i) => (
                <li key={s.title} className="step">
                  <span className="step__num" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Features */}
        <section className="section section--tint" id="features" aria-labelledby="features-title">
          <div className="container">
            <div className="section-head">
              <p className="eyebrow">Features</p>
              <h2 id="features-title">Three things, done well</h2>
              <p>We kept Chairside focused on what actually keeps your schedule full.</p>
            </div>

            <div className="features">
              <article className="feature">
                <div className="feature__icon"><IconCalendar className="icon" /></div>
                <h3>Online booking that syncs with your calendar</h3>
                <p>
                  Patients book from your website or a link you text them — any time, even after
                  hours. Appointments appear on the calendar you already use, so there&rsquo;s no
                  double-booking and no second system to check.
                </p>
                <ul className="ticks">
                  <li><IconCheck className="icon-sm" /> Only shows the times you choose to offer</li>
                  <li><IconCheck className="icon-sm" /> Set appointment types and lengths</li>
                  <li><IconCheck className="icon-sm" /> Works on any phone, no app download</li>
                </ul>
              </article>

              <article className="feature">
                <div className="feature__icon"><IconMessage className="icon" /></div>
                <h3>Automatic text and email reminders</h3>
                <p>
                  Patients get a clear reminder before every visit and can confirm with a one-letter
                  reply. Your team sees who&rsquo;s confirmed at a glance — no more calling down the list.
                </p>
                <ul className="ticks">
                  <li><IconCheck className="icon-sm" /> Written in your office&rsquo;s voice</li>
                  <li><IconCheck className="icon-sm" /> You choose when they&rsquo;re sent</li>
                  <li><IconCheck className="icon-sm" /> See confirmations at a glance</li>
                </ul>
              </article>

              <article className="feature">
                <div className="feature__icon"><IconRefill className="icon" /></div>
                <h3>A waitlist that fills cancelled slots</h3>
                <p>
                  When someone cancels, Chairside offers the opening to patients on your waitlist.
                  The first to accept gets booked. Your hygienist&rsquo;s afternoon stays full without
                  anyone picking up the phone.
                </p>
                <ul className="ticks">
                  <li><IconCheck className="icon-sm" /> Runs on its own, day or night</li>
                  <li><IconCheck className="icon-sm" /> Patients join from the booking page</li>
                  <li><IconCheck className="icon-sm" /> You stay in control of who gets offered</li>
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="section" id="pricing" aria-labelledby="pricing-title">
          <div className="container pricing">
            <div className="pricing__copy">
              <p className="eyebrow">Pricing</p>
              <h2 id="pricing-title">One plan. One simple price.</h2>
              <p>
                No tiers to compare and no setup fee.
                Try everything free for 14 days, then decide.
              </p>
            </div>

            <div className="price-card">
              <p className="price-card__name">Chairside</p>
              <p className="price-card__price">
                <span className="price-card__amount">$79</span>
                <span className="price-card__per">/month<br />per location</span>
              </p>
              <ul className="ticks ticks--card">
                {included.map((item) => (
                  <li key={item}><IconCheck className="icon-sm" /> {item}</li>
                ))}
              </ul>
              <a href="#start" className="btn btn--primary btn--lg btn--block">Start 14-day free trial</a>
              <p className="price-card__note">No setup fee · Billed monthly · Cancel anytime</p>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="section section--tint" id="faq" aria-labelledby="faq-title">
          <div className="container narrow">
            <div className="section-head section-head--left">
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title">Questions we hear from office managers</h2>
            </div>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q} className="faq__item">
                  <summary>
                    <span>{f.q}</span>
                    <span className="faq__chev" aria-hidden="true" />
                  </summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
            <p className="faq__more">
              Still have a question? Email <a href="mailto:hello@example.com">hello@example.com</a> and a
              real person will get back to you.
            </p>
          </div>
        </section>

        {/* Final CTA */}
        <section className="section cta" id="start" aria-labelledby="cta-title">
          <div className="container narrow center">
            <h2 id="cta-title">Try Chairside free for 14 days</h2>
            <p className="lead">
              Set it up, send a few reminders, and see how your week looks. If it&rsquo;s not for
              you, cancel — no setup fee, no hard feelings.
            </p>
            <TrialForm />
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <Logo />
          <nav aria-label="Footer">
            <ul>
              <li><a href="#how-it-works">How it works</a></li>
              <li><a href="#features">Features</a></li>
              <li><a href="#pricing">Pricing</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </nav>
          <p className="site-footer__copy">© {new Date().getFullYear()} Chairside. Scheduling for independent dental offices.</p>
        </div>
      </footer>
    </>
  );
}
