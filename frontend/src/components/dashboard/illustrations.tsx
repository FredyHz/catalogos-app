// Ilustraciones de las tarjetas del panel (SVG propios, sin imágenes externas).
const V1 = '#A855F7', V2 = '#7C3AED', V3 = '#4C1D95', PINK = '#F472B6', GOLD = '#FBBF24';

function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-v`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={V1} /><stop offset="1" stopColor={V3} /></linearGradient>
      <linearGradient id={`${id}-p`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={PINK} /><stop offset="1" stopColor={V2} /></linearGradient>
      <linearGradient id={`${id}-d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2F4A" /><stop offset="1" stopColor="#171A2B" /></linearGradient>
    </defs>
  );
}
const wrap = (children: React.ReactNode) => (
  <svg viewBox="0 0 240 140" className="w-full h-full" aria-hidden="true" preserveAspectRatio="xMidYMid meet">{children}</svg>
);

export function PosterArt() {
  return wrap(<>
    <Defs id="po" />
    <circle cx="190" cy="40" r="46" fill={V2} opacity="0.25" />
    <g transform="rotate(-6 100 70)">
      <rect x="62" y="12" width="98" height="120" rx="8" fill="url(#po-v)" stroke="rgba(255,255,255,0.25)" />
      <rect x="72" y="24" width="52" height="7" rx="3" fill="#fff" opacity="0.95" />
      <text x="72" y="50" fontSize="11" fontWeight="800" fill="#fff" fontFamily="Poppins, sans-serif">GRANDES</text>
      <text x="72" y="63" fontSize="11" fontWeight="800" fill={GOLD} fontFamily="Poppins, sans-serif">IDEAS</text>
      <text x="72" y="75" fontSize="6" fill="#E9D5FF" fontFamily="Poppins, sans-serif">PARA TU NEGOCIO</text>
      <rect x="72" y="86" width="76" height="30" rx="5" fill="url(#po-p)" opacity="0.9" />
      <circle cx="136" cy="98" r="8" fill="#fff" opacity="0.85" />
      <rect x="72" y="122" width="40" height="4" rx="2" fill="#fff" opacity="0.5" />
    </g>
    <path d="M168 78 l30 -14 v34 l-30 -14 z" fill={GOLD} /><rect x="160" y="82" width="12" height="12" rx="2" fill={V1} />
    <path d="M205 62 l9 -5 M207 80 l11 0 M205 96 l9 5" stroke={GOLD} strokeWidth="3" strokeLinecap="round" />
  </>);
}

export function AdArt() {
  return wrap(<>
    <Defs id="ad" />
    <circle cx="60" cy="38" r="34" fill={V2} opacity="0.25" />
    <rect x="34" y="18" width="116" height="104" rx="10" fill="url(#ad-v)" stroke="rgba(255,255,255,0.25)" />
    <circle cx="70" cy="58" r="26" fill={GOLD} />
    <text x="70" y="55" textAnchor="middle" fontSize="19" fontWeight="800" fill="#3B0764" fontFamily="Poppins, sans-serif">-50%</text>
    <text x="70" y="69" textAnchor="middle" fontSize="7" fontWeight="700" fill="#3B0764" fontFamily="Poppins, sans-serif">OFERTA</text>
    <rect x="46" y="94" width="60" height="7" rx="3" fill="#fff" opacity="0.9" /><rect x="46" y="106" width="40" height="5" rx="2.5" fill="#fff" opacity="0.45" />
    <g transform="translate(150 58)">
      <rect x="0" y="14" width="60" height="62" rx="8" fill="url(#ad-p)" />
      <path d="M14 14 v-6 a16 16 0 0 1 32 0 v6" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      <path d="M30 34 l5 10 11 1.5 -8 8 2 11 -10 -5.5 -10 5.5 2 -11 -8 -8 11 -1.5 z" fill="#fff" opacity="0.95" />
    </g>
  </>);
}

export function CatalogArt() {
  return wrap(<>
    <Defs id="ca" />
    <ellipse cx="120" cy="126" rx="92" ry="8" fill="#000" opacity="0.3" />
    <path d="M120 30 C96 18 56 18 30 28 v88 c26 -10 66 -10 90 2 z" fill="url(#ca-d)" stroke="rgba(255,255,255,0.22)" />
    <path d="M120 30 C144 18 184 18 210 28 v88 c-26 -10 -66 -10 -90 2 z" fill="url(#ca-d)" stroke="rgba(255,255,255,0.22)" />
    <rect x="42" y="38" width="32" height="30" rx="4" fill="url(#ca-v)" /><rect x="80" y="38" width="30" height="30" rx="4" fill="url(#ca-p)" />
    <rect x="42" y="74" width="68" height="5" rx="2.5" fill="#fff" opacity="0.7" /><rect x="42" y="84" width="44" height="4" rx="2" fill="#fff" opacity="0.35" />
    <rect x="42" y="96" width="24" height="10" rx="5" fill={GOLD} />
    <rect x="130" y="38" width="68" height="40" rx="4" fill="url(#ca-v)" /><circle cx="152" cy="52" r="6" fill="#fff" opacity="0.85" /><path d="M130 78 l22 -18 16 12 12 -9 18 15 z" fill="#fff" opacity="0.3" />
    <rect x="130" y="86" width="52" height="5" rx="2.5" fill="#fff" opacity="0.7" /><rect x="130" y="96" width="36" height="4" rx="2" fill="#fff" opacity="0.35" />
    <rect x="172" y="96" width="26" height="10" rx="5" fill={GOLD} />
  </>);
}

export function EditorArt() {
  return wrap(<>
    <Defs id="ed" />
    <rect x="22" y="14" width="196" height="112" rx="10" fill="url(#ed-d)" stroke="rgba(255,255,255,0.22)" />
    <circle cx="36" cy="26" r="3" fill="#F87171" /><circle cx="47" cy="26" r="3" fill={GOLD} /><circle cx="58" cy="26" r="3" fill="#34D399" />
    <rect x="30" y="40" width="22" height="78" rx="6" fill="#0F1220" />
    {[48, 62, 76, 90, 104].map((y, i) => <rect key={y} x="36" y={y} width="10" height="8" rx="2" fill={i === 1 ? V1 : '#4B5170'} />)}
    <rect x="62" y="38" width="104" height="82" rx="4" fill="#fff" />
    <rect x="62" y="38" width="104" height="82" rx="4" fill="url(#ed-v)" opacity="0.12" />
    <rect x="72" y="48" width="52" height="30" rx="3" fill="url(#ed-p)" /><path d="M72 78 l16 -14 12 9 10 -7 14 12 z" fill="#fff" opacity="0.35" />
    <rect x="72" y="86" width="64" height="6" rx="3" fill={V3} opacity="0.8" /><rect x="72" y="98" width="42" height="5" rx="2.5" fill={V3} opacity="0.35" />
    <rect x="62" y="38" width="104" height="82" rx="4" fill="none" stroke={V1} strokeDasharray="4 3" />
    {[[62, 38], [166, 38], [62, 120], [166, 120]].map(([x, y]) => <rect key={`${x}${y}`} x={x - 3} y={y - 3} width="6" height="6" fill="#fff" stroke={V2} />)}
    <rect x="176" y="40" width="34" height="78" rx="6" fill="#0F1220" />
    <circle cx="193" cy="62" r="12" fill="none" stroke="#fff" strokeOpacity="0.15" strokeWidth="6" />
    <path d="M193 50 a12 12 0 0 1 12 12" stroke={PINK} strokeWidth="6" fill="none" /><path d="M205 62 a12 12 0 0 1 -12 12" stroke={GOLD} strokeWidth="6" fill="none" /><path d="M193 74 a12 12 0 0 1 -12 -12" stroke={V1} strokeWidth="6" fill="none" />
    <rect x="182" y="86" width="22" height="5" rx="2.5" fill="#fff" opacity="0.5" /><rect x="182" y="96" width="16" height="5" rx="2.5" fill="#fff" opacity="0.3" />
  </>);
}

export function GlobeArt() {
  return wrap(<>
    <Defs id="gl" />
    <circle cx="105" cy="72" r="52" fill="url(#gl-v)" stroke="rgba(255,255,255,0.3)" />
    <g fill="none" stroke="#fff" strokeOpacity="0.35">
      <ellipse cx="105" cy="72" rx="22" ry="52" /><ellipse cx="105" cy="72" rx="42" ry="52" /><line x1="53" y1="72" x2="157" y2="72" />
      <path d="M60 46 Q105 58 150 46" /><path d="M60 98 Q105 86 150 98" />
    </g>
    <path d="M78 48 q10 -8 20 -2 q6 10 -4 16 q-12 2 -16 -14z M112 78 q14 -6 24 4 q-2 14 -16 14 q-10 -6 -8 -18z" fill="#C4B5FD" opacity="0.55" />
    <g transform="translate(150 24) rotate(18)">
      <path d="M0 22 L58 0 L36 44 L26 28 Z" fill="#fff" /><path d="M26 28 L58 0 L30 33 Z" fill="#DDD6FE" /><path d="M26 28 L30 44 L36 44 Z" fill={V1} />
    </g>
    <path d="M150 70 q-10 20 -40 32" stroke="#fff" strokeOpacity="0.5" strokeDasharray="3 4" strokeWidth="2" fill="none" strokeLinecap="round" />
  </>);
}

export function BrandArt() {
  return wrap(<>
    <Defs id="br" />
    <rect x="30" y="22" width="120" height="96" rx="12" fill="url(#br-d)" stroke="rgba(255,255,255,0.22)" />
    <circle cx="62" cy="52" r="16" fill="url(#br-p)" /><text x="62" y="57" textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff" fontFamily="Poppins, sans-serif">S</text>
    <rect x="86" y="42" width="48" height="6" rx="3" fill="#fff" opacity="0.85" /><rect x="86" y="54" width="32" height="5" rx="2.5" fill="#fff" opacity="0.4" />
    {[V1, V2, PINK, GOLD, '#34D399'].map((c, i) => <rect key={c} x={42 + i * 22} y="82" width="18" height="24" rx="5" fill={c} />)}
    <g transform="translate(150 30) rotate(14)">
      <path d="M26 6 c26 -4 46 14 40 36 c-4 14 -18 14 -24 8 c-6 -6 -14 -2 -12 6 c2 8 -4 14 -14 12 C4 62 -4 40 6 24 C12 14 18 8 26 6z" fill="url(#br-v)" stroke="rgba(255,255,255,0.35)" />
      <circle cx="26" cy="22" r="5" fill={GOLD} /><circle cx="44" cy="26" r="5" fill={PINK} /><circle cx="18" cy="40" r="5" fill="#34D399" />
    </g>
    <rect x="196" y="86" width="8" height="40" rx="3" fill="#E9D5FF" transform="rotate(30 200 106)" /><rect x="196" y="82" width="8" height="12" rx="3" fill={V1} transform="rotate(30 200 88)" />
  </>);
}
