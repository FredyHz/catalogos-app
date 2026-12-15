// Sistema visual del panel principal (StyleFreds Pro): grafito + violeta.
// Los colores, sombras y radios viven aquí para que todas las piezas del panel se vean iguales.
export const D = {
  bg: '#0D0F17',
  surface: '#151826',
  card: '#1A1E2E',
  cardHi: '#212640',
  border: 'rgba(255,255,255,0.08)',
  borderHover: 'rgba(168,85,247,0.6)',
  violet: '#7C3AED',
  violetBright: '#A855F7',
  violetSoft: 'rgba(124,58,237,0.16)',
  text: '#F8FAFC',
  muted: '#A1A1B5',
  glow: '0 0 0 1px rgba(168,85,247,0.35), 0 18px 50px -12px rgba(124,58,237,0.55)',
  shadow: '0 10px 30px -12px rgba(0,0,0,0.6)',
  radius: 20,
} as const;

export const cardBg = `linear-gradient(160deg, ${D.cardHi} 0%, ${D.card} 45%, ${D.surface} 100%)`;
