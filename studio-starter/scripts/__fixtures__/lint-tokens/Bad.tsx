// lint:tokens fixture — inline styles marked BAD must be reported (see scripts/lint-tokens.test.ts).
export function Bad() {
  return (
    <div style={{ padding: 'var(--space-4)', color: 'var(--color-text)' }}>
      <p style={{ color: '#333', fontSize: 14 }}>BAD line 5 (twice)</p>
      <p style={{ backgroundColor: 'white', fontSize: '0.875rem' }}>BAD line 6 (twice)</p>
      <p style={{ fontSize: 'var(--text-sm)', borderColor: 'transparent' }}>ok</p>
    </div>
  );
}
