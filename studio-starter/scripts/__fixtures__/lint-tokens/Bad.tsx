// lint:tokens fixture — each "BAD" marker = one expected violation on that line (scripts/scripts.test.ts).
const card = {
  padding: 'var(--space-4)',
  color: '#444', // BAD
  fontSize: 15, // BAD
};

export function Bad() {
  return (
    <div style={{ padding: 'var(--space-4)', color: 'var(--color-text)' }}>
      <p style={{ color: '#333', fontSize: 14 }}>BAD BAD</p>
      <p style={{ backgroundColor: 'white', fontSize: '0.875rem' }}>BAD BAD</p>
      <p style={{ fontSize: 'var(--text-sm)', borderColor: 'transparent' }}>ok</p>
      <p style={card}>ok</p>
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <circle cx="5" cy="5" r="4" fill="#0f0" stroke="currentColor" />{/* BAD */}
        <rect width="2" height="2" stroke="red" fill="none" />{/* BAD */}
        <text fontSize={12} fill="var(--color-text)">x</text>{/* BAD */}
        <stop stopColor="purple" />{/* BAD */}
        <path d="M0 0" fill="url(#fade)" />
      </svg>
    </div>
  );
}
