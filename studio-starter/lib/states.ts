/**
 * App-state switch for screenshots and critique: any page can read `?state=`
 * and render that state from fake data, without a backend.
 */
export const APP_STATES = ['default', 'loading', 'empty', 'error', 'many'] as const;
export type AppState = (typeof APP_STATES)[number];

export function parseState(
  value: string | string[] | undefined,
  allowed: readonly string[] = APP_STATES,
  fallback: AppState = 'default',
): AppState {
  const v = Array.isArray(value) ? value[0] : value;
  return v && allowed.includes(v) ? (v as AppState) : fallback;
}
