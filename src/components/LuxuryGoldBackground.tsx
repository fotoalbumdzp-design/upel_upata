/**
 * Fondo vectorial de lujo negro mate + franjas geométricas doradas metálicas
 * inspirado en el diseño de referencia de Graduación UPEL UPATA 2026.
 */
export function LuxuryGoldBackground({ variant = 'hero' }: { variant?: 'hero' | 'page' }) {
  const isHero = variant === 'hero';
  const idPrefix = isHero ? 'hero-gold' : 'page-gold';

  return (
    <div
      aria-hidden="true"
      className={
        isHero
          ? 'pointer-events-none absolute inset-0 overflow-hidden select-none'
          : 'pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none'
      }
    >
      {/* Lienzo negro carbón mate con sutil profundidad */}
      <div
        className="absolute inset-0"
        style={{
          background: isHero
            ? 'radial-gradient(ellipse 90% 85% at 15% 40%, #1d1d1c 0%, #111110 58%, #0a0a0a 100%)'
            : 'linear-gradient(160deg, #161615 0%, #0d0d0c 55%, #090909 100%)',
        }}
      />

      {/* Franjas diagonales doradas metálicas y rejilla de láminas finas en el lado derecho */}
      <svg
        viewBox="0 0 1440 800"
        preserveAspectRatio="xMaxYMid slice"
        className={`absolute inset-0 h-full w-full ${
          isHero ? 'opacity-95' : 'opacity-28 sm:opacity-38'
        }`}
      >
        <defs>
          {/* Gradiente metálico dorado principal (efecto reflejo realista) */}
          <linearGradient id={`${idPrefix}-ribbon-bright`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6e471a" />
            <stop offset="22%" stopColor="#b98636" />
            <stop offset="44%" stopColor="#f5de96" />
            <stop offset="56%" stopColor="#d9aa52" />
            <stop offset="78%" stopColor="#8c5e23" />
            <stop offset="100%" stopColor="#4c2e0f" />
          </linearGradient>

          {/* Gradiente metálico dorado secundario (más cálido y profundo) */}
          <linearGradient id={`${idPrefix}-ribbon-deep`} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4a2e10" />
            <stop offset="28%" stopColor="#9c6a28" />
            <stop offset="50%" stopColor="#ecc972" />
            <stop offset="72%" stopColor="#7a4e1c" />
            <stop offset="100%" stopColor="#3c230b" />
          </linearGradient>

          {/* Gradiente horizontal sutil para las láminas doradas */}
          <linearGradient id={`${idPrefix}-slat-metal`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#5a3915" />
            <stop offset="35%" stopColor="#d6a54f" />
            <stop offset="65%" stopColor="#f3d98e" />
            <stop offset="100%" stopColor="#754a1a" />
          </linearGradient>

          {/* Patrón de láminas doradas horizontales ligeramente inclinadas */}
          <pattern
            id={`${idPrefix}-louvers`}
            width="240"
            height="22"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(-11)"
          >
            <rect width="240" height="22" fill="#070706" />
            <rect y="0" width="240" height="5" fill={`url(#${idPrefix}-slat-metal)`} opacity="0.88" />
            <rect y="5" width="240" height="1.5" fill="#2c1908" opacity="0.95" />
          </pattern>

          {/* Sombra realista entre listones */}
          <filter id={`${idPrefix}-shadow`} x="-30%" y="-20%" width="160%" height="140%">
            <feDropShadow dx="-8" dy="4" stdDeviation="10" floodColor="#000000" floodOpacity="0.82" />
          </filter>

          {/* Máscara para fundir suavemente hacia el negro izquierdo en pantallas pequeñas */}
          <linearGradient id={`${idPrefix}-edge-fade`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="56%" stopColor="white" stopOpacity="0" />
            <stop offset="72%" stopColor="white" stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="1" />
          </linearGradient>
          <mask id={`${idPrefix}-mask`}>
            <rect width="1440" height="800" fill={`url(#${idPrefix}-edge-fade)`} />
          </mask>
        </defs>

        <g mask={`url(#${idPrefix}-mask)`}>
          {/* Fondo de láminas doradas paralelas detrás de los listones */}
          <polygon
            points="1065,-40 1480,-40 1480,840 1120,840"
            fill={`url(#${idPrefix}-louvers)`}
          />

          {/* Listón diagonal inferior izquierdo→derecha (pasa por detrás) */}
          <g filter={`url(#${idPrefix}-shadow)`}>
            <polygon
              points="1205,-40 1280,-40 1120,840 1045,840"
              fill={`url(#${idPrefix}-ribbon-deep)`}
            />
            <polygon
              points="1175,-40 1200,-40 1040,840 1015,840"
              fill={`url(#${idPrefix}-ribbon-bright)`}
              opacity="0.72"
            />
          </g>

          {/* Listón diagonal principal (izquierda superior → derecha inferior) */}
          <g filter={`url(#${idPrefix}-shadow)`}>
            <polygon
              points="1035,-40 1092,-40 1248,840 1191,840"
              fill={`url(#${idPrefix}-ribbon-bright)`}
            />
            {/* Filo de brillo interior */}
            <polygon
              points="1044,-40 1054,-40 1210,840 1200,840"
              fill="#fff3c6"
              opacity="0.55"
            />
            {/* Segundo listón paralelo más fino */}
            <polygon
              points="1098,-40 1126,-40 1282,840 1254,840"
              fill={`url(#${idPrefix}-ribbon-deep)`}
            />
          </g>

          {/* Banda ancha dorada metálica a la derecha */}
          <g filter={`url(#${idPrefix}-shadow)`}>
            <polygon
              points="1195,-40 1298,-40 1435,840 1332,840"
              fill={`url(#${idPrefix}-ribbon-bright)`}
            />
            {/* Brillo especular central de la banda ancha */}
            <polygon
              points="1238,-40 1262,-40 1399,840 1375,840"
              fill="#fff5cf"
              opacity="0.34"
            />
          </g>

          {/* Sombra vertical de cierre en la parte derecha */}
          <polygon
            points="1398,-40 1480,-40 1480,840 1450,840"
            fill="#070706"
            opacity="0.28"
          />
        </g>
      </svg>

      {/* Degradado adicional en móvil para garantizar lectura perfecta de textos blancos */}
      {isHero && (
        <div
          className="absolute inset-0 sm:hidden"
          style={{
            background:
              'linear-gradient(90deg, rgba(10,10,10,0.88) 0%, rgba(10,10,10,0.68) 65%, rgba(10,10,10,0.35) 100%)',
          }}
        />
      )}
    </div>
  );
}
