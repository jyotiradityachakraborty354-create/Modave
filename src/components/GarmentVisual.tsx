import { useEffect, useState } from 'react';
import { FALLBACK_PRODUCT_IMAGE } from '../data/seedProducts';
import type { GarmentSilhouette } from '../types';

interface GarmentVisualProps {
  image?: string;
  fallbackImage?: string;
  silhouette: GarmentSilhouette;
  colorHex?: string;
  alt: string;
  className?: string;
}

function adjustTone(hex: string): {
  base: string;
  shade: string;
  highlight: string;
  stroke: string;
  detail: string;
} {
  const clean = hex.replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  const isDark = luminance < 95;

  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (rr: number, gg: number, bb: number) =>
    `#${[rr, gg, bb].map((c) => clamp(c).toString(16).padStart(2, '0')).join('')}`;

  return {
    base: hex,
    shade: isDark ? toHex(r - 12, g - 12, b - 12) : toHex(r - 28, g - 28, b - 26),
    highlight: isDark ? toHex(r + 34, g + 34, b + 34) : toHex(r + 14, g + 14, b + 12),
    stroke: isDark ? '#3a3a38' : '#262523',
    detail: isDark ? '#5a5956' : '#8b8780',
  };
}

/**
 * Renders studio fashion photography with multi-tier onError fallback:
 * primary image -> secondary/local fallback image -> universal studio fallback -> monochrome atelier SVG plate.
 */
export function GarmentVisual({
  image,
  fallbackImage,
  silhouette,
  colorHex = '#1a1a1a',
  alt,
  className = '',
}: GarmentVisualProps) {
  const candidates = [image, fallbackImage, FALLBACK_PRODUCT_IMAGE].filter(
    (src, idx, arr): src is string => Boolean(src) && arr.indexOf(src) === idx
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [image, fallbackImage]);

  const activeSrc = candidates[candidateIndex];
  const isExternal = activeSrc?.startsWith('http');

  if (activeSrc) {
    return (
      <img
        src={activeSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setCandidateIndex((idx) => idx + 1)}
        className={`h-full w-full object-cover object-center ${
          isExternal ? 'grayscale-[75%] contrast-[1.04]' : ''
        } ${className}`}
      />
    );
  }

  const tone = adjustTone(colorHex);
  const gradId = `atelier-grad-${silhouette}-${colorHex.replace('#', '')}`;

  return (
    <div
      role="img"
      aria-label={alt}
      className={`flex h-full w-full items-center justify-center bg-[#ffffff] p-4 ${className}`}
    >
      <svg
        viewBox="0 0 300 400"
        className="h-full w-full max-h-full max-w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={tone.highlight} />
            <stop offset="48%" stopColor={tone.base} />
            <stop offset="100%" stopColor={tone.shade} />
          </linearGradient>
        </defs>

        {silhouette === 'shirt' && (
          <g stroke={tone.stroke} strokeWidth="1.15" strokeLinejoin="round">
            <path
              d="M98 86 Q68 96 52 134 L60 294 L83 294 L90 162 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M202 86 Q232 96 248 134 L240 294 L217 294 L210 162 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M98 86 L126 72 L150 86 L174 72 L202 86 L210 162 L212 336 Q150 346 88 336 L90 162 Z"
              fill={`url(#${gradId})`}
            />
            <path d="M126 72 L150 96 L174 72 L166 65 L150 75 L134 65 Z" fill={tone.highlight} />
            <path d="M126 72 L116 100 L150 96 L184 100 L174 72" fill={tone.highlight} />
            <rect x="145" y="96" width="10" height="240" fill={tone.base} stroke={tone.detail} strokeWidth="0.85" />
            <line x1="59" y1="274" x2="83" y2="274" stroke={tone.detail} />
            <line x1="217" y1="274" x2="241" y2="274" stroke={tone.detail} />
          </g>
        )}

        {silhouette === 'trousers' && (
          <g stroke={tone.stroke} strokeWidth="1.15" strokeLinejoin="round">
            <path
              d="M96 58 L204 58 L215 140 L210 352 L160 352 L150 164 L140 352 L90 352 L85 140 Z"
              fill={`url(#${gradId})`}
            />
            <rect x="96" y="56" width="108" height="22" fill={tone.shade} />
            <line x1="150" y1="56" x2="150" y2="148" stroke={tone.detail} />
            <line x1="118" y1="78" x2="113" y2="352" stroke={tone.detail} strokeWidth="0.85" opacity="0.65" />
            <line x1="130" y1="78" x2="127" y2="156" stroke={tone.detail} strokeWidth="0.85" opacity="0.65" />
            <line x1="182" y1="78" x2="187" y2="352" stroke={tone.detail} strokeWidth="0.85" opacity="0.65" />
            <line x1="170" y1="78" x2="173" y2="156" stroke={tone.detail} strokeWidth="0.85" opacity="0.65" />
            <rect x="108" y="56" width="4" height="22" fill={tone.highlight} />
            <rect x="148" y="56" width="4" height="22" fill={tone.highlight} />
            <rect x="188" y="56" width="4" height="22" fill={tone.highlight} />
          </g>
        )}

        {silhouette === 'sweater' && (
          <g stroke={tone.stroke} strokeWidth="1.15" strokeLinejoin="round">
            <path
              d="M96 84 Q64 96 48 138 L60 302 L86 300 L96 168 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M204 84 Q236 96 252 138 L240 302 L214 300 L204 168 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M96 84 L123 72 Q150 94 177 72 L204 84 L204 168 L204 328 L96 328 L96 168 Z"
              fill={`url(#${gradId})`}
            />
            <path
              d="M119 74 Q150 104 181 74 Q150 90 119 74 Z"
              fill={tone.shade}
            />
            <rect x="96" y="308" width="108" height="20" fill={tone.shade} stroke={tone.detail} strokeWidth="0.85" />
            <line x1="59" y1="282" x2="87" y2="280" stroke={tone.detail} />
            <line x1="213" y1="280" x2="241" y2="282" stroke={tone.detail} />
          </g>
        )}

        {silhouette === 'blazer' && (
          <g stroke={tone.stroke} strokeWidth="1.15" strokeLinejoin="round">
            <path d="M92 84 Q66 94 54 128 L60 296 L84 296 L94 162 Z" fill={`url(#${gradId})`} />
            <path d="M208 84 Q234 94 246 128 L240 296 L216 296 L206 162 Z" fill={`url(#${gradId})`} />
            <path
              d="M92 84 L126 68 L150 184 L174 68 L208 84 L206 162 L212 336 L156 336 L150 298 L144 336 L88 336 L94 162 Z"
              fill={`url(#${gradId})`}
            />
            <path d="M126 68 L110 118 L124 126 L114 142 L150 198 L142 124 Z" fill={tone.highlight} />
            <path d="M174 68 L190 118 L176 126 L186 142 L150 198 L158 124 Z" fill={tone.highlight} />
            <circle cx="150" cy="212" r="4.5" fill={tone.shade} stroke={tone.detail} />
            <line x1="150" y1="198" x2="150" y2="298" stroke={tone.detail} />
            <rect x="98" y="248" width="38" height="9" fill={tone.shade} stroke={tone.detail} strokeWidth="0.85" />
            <rect x="164" y="248" width="38" height="9" fill={tone.shade} stroke={tone.detail} strokeWidth="0.85" />
            <line x1="168" y1="138" x2="194" y2="138" stroke={tone.detail} strokeWidth="1" />
          </g>
        )}

        {silhouette === 'skirt' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            <path
              d="M106 72 L194 72 L236 346 Q150 358 64 346 Z"
              fill={`url(#${gradId})`}
            />
            {/* Flat Waistband */}
            <rect x="106" y="64" width="88" height="16" fill={tone.shade} />
            {/* Razor Knife Pleats */}
            {[114, 124, 134, 144, 154, 164, 174, 184].map((x, i) => {
              const bottomX = 76 + i * 21;
              return (
                <line
                  key={x}
                  x1={x}
                  y1={80}
                  x2={bottomX}
                  y2={348}
                  stroke={tone.detail}
                  strokeWidth="0.9"
                  opacity="0.72"
                />
              );
            })}
          </g>
        )}

        {silhouette === 'trench' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            <path d="M92 86 L46 130 L56 286 L82 286 L92 162 Z" fill={`url(#${gradId})`} />
            <path d="M208 86 L254 130 L244 286 L218 286 L208 162 Z" fill={`url(#${gradId})`} />
            <path
              d="M92 86 L124 70 L150 118 L176 70 L208 86 L210 170 L226 340 L74 340 L90 170 Z"
              fill={`url(#${gradId})`}
            />
            {/* Storm Flaps & Collar */}
            <path d="M124 70 L108 118 L150 132 L192 118 L176 70 L150 94 Z" fill={tone.highlight} />
            <path d="M96 122 L144 134 L144 166 L94 160 Z" fill={tone.highlight} opacity="0.85" />
            {/* Waist Belt */}
            <rect x="86" y="196" width="128" height="14" fill={tone.shade} />
            <rect x="142" y="194" width="16" height="18" fill={tone.highlight} stroke={tone.stroke} />
            {/* Double-breasted buttons */}
            {[146, 176, 232, 266].map((y) => (
              <g key={y}>
                <circle cx="134" cy={y} r="3.5" fill={tone.shade} stroke={tone.detail} />
                <circle cx="166" cy={y} r="3.5" fill={tone.shade} stroke={tone.detail} />
              </g>
            ))}
          </g>
        )}

        {silhouette === 'overshirt' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            <path d="M92 94 L48 134 L60 280 L84 280 L92 166 Z" fill={`url(#${gradId})`} />
            <path d="M208 94 L252 134 L240 280 L216 280 L208 166 Z" fill={`url(#${gradId})`} />
            <path
              d="M92 94 L126 78 Q150 92 174 78 L208 94 L210 318 L90 318 Z"
              fill={`url(#${gradId})`}
            />
            {/* Mandarin collar */}
            <path d="M126 78 Q150 94 174 78 L174 90 Q150 104 126 90 Z" fill={tone.highlight} />
            <line x1="150" y1="96" x2="150" y2="318" stroke={tone.detail} />
            {/* Dual patch pockets */}
            <rect x="104" y="152" width="32" height="36" fill={tone.highlight} stroke={tone.detail} />
            <rect x="164" y="152" width="32" height="36" fill={tone.highlight} stroke={tone.detail} />
            {[120, 162, 204, 246, 286].map((y) => (
              <circle key={y} cx="150" cy={y} r="2.8" fill={tone.shade} stroke={tone.detail} />
            ))}
          </g>
        )}

        {silhouette === 'beanie-set' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            {/* Beanie */}
            <path
              d="M98 156 C98 92 202 92 202 156 L202 180 L98 180 Z"
              fill={`url(#${gradId})`}
            />
            <rect x="94" y="150" width="112" height="34" fill={tone.shade} />
            {[112, 128, 144, 160, 176, 192].map((x) => (
              <line key={x} x1={x} y1="150" x2={x} y2="184" stroke={tone.detail} strokeWidth="0.9" />
            ))}
            {/* Folded Ribbed Scarf */}
            <rect x="86" y="218" width="128" height="96" fill={`url(#${gradId})`} />
            <rect x="86" y="252" width="128" height="30" fill={tone.highlight} stroke={tone.detail} />
            {[94, 108, 122, 136, 150, 164, 178, 192, 206].map((x) => (
              <line key={x} x1={x} y1="314" x2={x} y2="334" stroke={tone.stroke} strokeWidth="1.1" />
            ))}
          </g>
        )}

        {silhouette === 'scarf' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            {/* Draped Artisanal Wrap Scarf */}
            <path
              d="M104 68 L196 68 L206 322 L156 322 L150 184 L144 322 L94 322 Z"
              fill={`url(#${gradId})`}
            />
            <path d="M96 108 Q150 132 204 108 L202 158 Q150 180 98 158 Z" fill={tone.highlight} />
            {/* Delicate Eyelash Fringes */}
            {Array.from({ length: 14 }).map((_, idx) => {
              const xLeft = 96 + idx * 3.6;
              const xRight = 158 + idx * 3.6;
              return (
                <g key={idx}>
                  <line x1={xLeft} y1="322" x2={xLeft} y2="344" stroke={tone.stroke} strokeWidth="0.8" />
                  <line x1={xRight} y1="322" x2={xRight} y2="344" stroke={tone.stroke} strokeWidth="0.8" />
                </g>
              );
            })}
          </g>
        )}

        {silhouette === 'belt' && (
          <g stroke={tone.stroke} strokeWidth="1.25" strokeLinejoin="round">
            {/* Coiled Bridle Leather Belt */}
            <ellipse cx="150" cy="204" rx="88" ry="62" fill="none" stroke={`url(#${gradId})`} strokeWidth="26" />
            <ellipse cx="150" cy="204" rx="101" ry="75" fill="none" stroke={tone.stroke} strokeWidth="1.2" />
            <ellipse cx="150" cy="204" rx="75" ry="49" fill="none" stroke={tone.stroke} strokeWidth="1.2" />
            {/* Architectural Gunmetal Buckle */}
            <rect x="52" y="186" width="38" height="36" fill="#ffffff" stroke="#111111" strokeWidth="4" />
            <line x1="70" y1="186" x2="70" y2="222" stroke="#111111" strokeWidth="2.5" />
            <line x1="70" y1="204" x2="90" y2="204" stroke="#111111" strokeWidth="2.5" />
            {/* Keeper loop */}
            <rect x="98" y="188" width="12" height="32" fill={tone.shade} />
          </g>
        )}

        {silhouette === 'eyewear' && (
          <g stroke={tone.stroke} strokeWidth="1.4" strokeLinejoin="round">
            {/* Sculpted Rectangular Acetate Frames */}
            <path
              d="M36 168 L138 168 L132 232 L46 232 Z"
              fill={tone.base}
            />
            <path
              d="M162 168 L264 168 L254 232 L168 232 Z"
              fill={tone.base}
            />
            {/* Bridge */}
            <path d="M134 176 L166 176 L162 192 L138 192 Z" fill={tone.base} />
            {/* Mineral Lenses */}
            <path d="M46 177 L128 177 L123 222 L54 222 Z" fill="#2f2f2f" opacity="0.88" />
            <path d="M172 177 L254 177 L246 222 L177 222 Z" fill="#2f2f2f" opacity="0.88" />
            {/* Subtle specular studio glint */}
            <line x1="58" y1="184" x2="78" y2="216" stroke="#ffffff" strokeWidth="2" opacity="0.22" />
            <line x1="184" y1="184" x2="204" y2="216" stroke="#ffffff" strokeWidth="2" opacity="0.22" />
            {/* Rivet pins */}
            <circle cx="44" cy="176" r="1.8" fill="#d8d6d2" />
            <circle cx="256" cy="176" r="1.8" fill="#d8d6d2" />
          </g>
        )}
      </svg>
    </div>
  );
}
