/** One look for the whole app: the UMA navy and orange, soft white cards on a light grey ground. */
export const C = {
  navy: '#17407A',
  navyDeep: '#0F2D57',
  blue: '#0B67C9',
  orange: '#ED7D31',
  bg: '#F3F5FA',
  card: '#FFFFFF',
  ink: '#14202B',
  text: '#3A4759',
  muted: '#7A879C',
  line: '#E6EAF2',
  soft: '#EEF3FB',
  green: '#16A34A',
  greenSoft: '#E8F7EE',
  red: '#DC2626',
  redSoft: '#FDECEC',
  amber: '#D97706',
  amberSoft: '#FEF4E6',
};

export const R = { sm: 10, md: 14, lg: 20, xl: 28 };

export const shadow = {
  shadowColor: '#17407A',
  shadowOpacity: 0.08,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

export const font = {
  h1: { fontSize: 24, fontWeight: '800' as const, color: C.ink },
  h2: { fontSize: 18, fontWeight: '700' as const, color: C.ink },
  h3: { fontSize: 15, fontWeight: '700' as const, color: C.ink },
  body: { fontSize: 14, color: C.text },
  small: { fontSize: 12, color: C.muted },
  label: { fontSize: 11, fontWeight: '700' as const, color: C.muted, letterSpacing: 0.6, textTransform: 'uppercase' as const },
};
