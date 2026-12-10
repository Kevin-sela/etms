/** Design tokens — colour system v2. Source: docs/DESIGN.md §2 and the design canvas. */
export const color = {
  neutral: {
    0: '#FFFFFF', 25: '#F8F9FC', 50: '#F1F3F8', 100: '#E5E8F0', 200: '#D3D8E3',
    400: '#8C95AB', 500: '#5E6883', 700: '#343D55', 900: '#121829', ink: '#0B1220'
  },
  blue: { 50: '#EEF3FF', 100: '#DCE6FF', 300: '#9CB5FA', 500: '#2F5EE6', 600: '#2450CC', 700: '#1C3FA3' },
  status: {
    ok: { text: '#0F7A4D', tint: '#E8F6EF', border: '#93D4B4', solid: '#16A06A' },
    warning: { text: '#B54708', tint: '#FFF4E5', border: '#F7B76B', solid: '#E07B12' },
    fault: { text: '#B42318', tint: '#FEEEEC', border: '#F5A9A2', solid: '#D92D20' },
    info: { text: '#0B6A8F', tint: '#E6F6FB', border: '#9ED8EC', solid: '#0E9AC7' },
    closed: { text: '#4A5470', tint: '#F1F3F8', border: '#A3ABBE', solid: '#8C95AB' }
  },
  brand: { gold: '#F5B700' },
  data: ['#2F5EE6', '#6E56CF', '#0E9AC7', '#C9A26B']
} as const;

export const font = {
  display: "'Space Grotesk', Inter, system-ui, sans-serif",
  body: 'Inter, system-ui, sans-serif'
} as const;

export const radius = { input: 12, button: 12, card: 16, pill: 999, phone: 36 } as const;
export const touch = { min: 44, kiosk: 56 } as const;

export const statusLabel = {
  ok: '✓ OK',
  warning: '! WARNING',
  fault: '✕ FAULT',
  info: 'i INFO',
  closed: '– CLOSED'
} as const;
