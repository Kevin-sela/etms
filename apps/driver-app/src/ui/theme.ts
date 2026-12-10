/**
 * Driver app theme — colour system v2.1 from @etms/shared tokens (docs/DESIGN.md §2).
 * Never write a raw hex in a screen; add it here (and to tokens.ts) first.
 */
import { color } from '@etms/shared';

export const c = {
  ...color.neutral,
  canvas: '#EDF0F5',
  blue: color.blue,
  ok: color.status.ok,
  warn: color.status.warning,
  fault: color.status.fault,
  info: color.status.info,
  closed: color.status.closed,
  gold: color.brand.gold,
  plate: '#F6F1DC',
  inkRaised: '#1C2438',
  border2: '#C5CCDA'
} as const;

/** System fonts until Space Grotesk / Inter are bundled with expo-font (TODO(fonts)). */
export const f = {
  display: { fontWeight: '700' as const, letterSpacing: -0.4 },
  body: { fontWeight: '400' as const }
};

export const r = { input: 14, card: 18, pill: 999 } as const;

/** Card surface: white, 1 px n-200 border and a soft shadow so it stands off the canvas. */
export const surface = {
  backgroundColor: c[0],
  borderWidth: 1,
  borderColor: c[200],
  borderRadius: r.card,
  shadowColor: '#101828',
  shadowOpacity: 0.07,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1
} as const;
