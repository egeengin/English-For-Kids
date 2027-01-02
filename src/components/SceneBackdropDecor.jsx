import React, { useState } from 'react';
import { getBackdropImageUrl } from '../utils/stickerBookHelpers';

/**
 * Full-bleed illustrated scene backdrop for each V2 Sticker Scene theme.
 * Falls back gracefully to decorative SVG scenery if the image fails to load.
 */
export default function SceneBackdropDecor({ backdropId = 'treehouse' }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const imageUrl = getBackdropImageUrl(backdropId);

  if (imageUrl && failedUrl !== imageUrl) {
    return (
      <>
        <img
          src={imageUrl}
          alt=""
          aria-hidden="true"
          decoding="async"
          onError={() => setFailedUrl(imageUrl)}
          className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none select-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/20 to-transparent pointer-events-none"
        />
      </>
    );
  }

  if (backdropId === 'space_station') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Distant twinkling stars */}
        {[
          [55, 42, 2.5], [140, 88, 1.8], [230, 34, 2.8], [320, 74, 1.5],
          [410, 28, 2.2], [520, 62, 3], [610, 38, 1.8], [710, 82, 2.4],
          [760, 44, 2], [95, 138, 1.6], [460, 118, 1.5], [665, 128, 2.2],
        ].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fef08a" opacity="0.85" />
        ))}
        {/* Ringed Planet */}
        <circle cx="670" cy="78" r="34" fill="#818cf8" opacity="0.65" />
        <ellipse
          cx="670"
          cy="78"
          rx="58"
          ry="12"
          fill="none"
          stroke="#fde68a"
          strokeWidth="4"
          transform="rotate(-14 670 78)"
          opacity="0.7"
        />
        {/* Moon surface horizon */}
        <path d="M0 265 Q200 225 420 258 T800 245 L800 320 L0 320 Z" fill="#312e81" opacity="0.7" />
        <circle cx="205" cy="276" r="14" fill="#1e1b4b" opacity="0.5" />
        <circle cx="565" cy="282" r="20" fill="#1e1b4b" opacity="0.45" />
        <circle cx="725" cy="268" r="11" fill="#1e1b4b" opacity="0.4" />
        {/* Soft nebula glow */}
        <ellipse cx="180" cy="140" rx="140" ry="60" fill="#a855f7" opacity="0.16" />
      </svg>
    );
  }

  if (backdropId === 'basketball_arena') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Arena spotlights */}
        <polygon points="120,0 260,320 0,320" fill="#fef08a" opacity="0.22" />
        <polygon points="680,0 800,320 540,320" fill="#fef08a" opacity="0.22" />
        {/* Crowd silhouette bleachers */}
        <rect x="0" y="160" width="800" height="58" fill="#fdba74" opacity="0.32" />
        {/* Hardwood floor */}
        <rect x="0" y="218" width="800" height="102" fill="#f59e0b" opacity="0.3" />
        <line x1="0" y1="218" x2="800" y2="218" stroke="#ffffff" strokeWidth="4" opacity="0.8" />
        {/* Center court circle */}
        <ellipse cx="400" cy="268" rx="95" ry="28" fill="none" stroke="#ffffff" strokeWidth="4" opacity="0.7" />
        <line x1="400" y1="218" x2="400" y2="320" stroke="#ffffff" strokeWidth="3" opacity="0.65" />
        {/* Backboard & hoop */}
        <rect x="690" y="68" width="10" height="165" fill="#94a3b8" opacity="0.75" />
        <rect x="658" y="60" width="52" height="44" rx="6" fill="#ffffff" stroke="#ea580c" strokeWidth="4" opacity="0.85" />
        <line x1="654" y1="95" x2="680" y2="95" stroke="#ea580c" strokeWidth="5" />
      </svg>
    );
  }

  if (backdropId === 'piano_stage') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Warm stage spotlights */}
        <polygon points="400,0 180,320 620,320" fill="#fef9c3" opacity="0.35" />
        {/* Velvet curtains */}
        <path d="M0 0 L95 0 Q60 110 85 240 L0 265 Z" fill="#a21caf" opacity="0.38" />
        <path d="M800 0 L705 0 Q740 110 715 240 L800 265 Z" fill="#a21caf" opacity="0.38" />
        {/* Stage floor */}
        <rect x="0" y="242" width="800" height="78" fill="#c084fc" opacity="0.28" />
        {/* Piano keys stripe along floor edge */}
        {Array.from({ length: 16 }).map((_, i) => (
          <g key={i}>
            <rect
              x={i * 50}
              y="286"
              width="48"
              height="34"
              rx="3"
              fill="#ffffff"
              opacity="0.72"
            />
            {i % 7 !== 2 && i % 7 !== 6 && (
              <rect
                x={i * 50 + 34}
                y="286"
                width="22"
                height="20"
                rx="2"
                fill="#1e1b4b"
                opacity="0.48"
              />
            )}
          </g>
        ))}
        {/* Floating music notes */}
        <text x="155" y="92" fontSize="30" fill="#9333ea" opacity="0.45">♪</text>
        <text x="615" y="76" fontSize="34" fill="#db2777" opacity="0.45">♫</text>
        <text x="310" y="64" fontSize="22" fill="#7c3aed" opacity="0.38">♪</text>
      </svg>
    );
  }

  if (backdropId === 'dino_jungle') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Distant volcano */}
        <path d="M520 240 L600 95 L635 95 L720 240 Z" fill="#0f766e" opacity="0.35" />
        <path d="M598 95 Q618 72 640 95" fill="#fb923c" opacity="0.45" />
        {/* Rolling jungle hills */}
        <path d="M0 225 Q180 165 360 225 T800 215 L800 320 L0 320 Z" fill="#059669" opacity="0.28" />
        <path d="M0 258 Q260 215 540 258 T800 248 L800 320 L0 320 Z" fill="#047857" opacity="0.34" />
        {/* Prehistoric palm / fern silhouettes */}
        <rect x="64" y="135" width="12" height="145" rx="6" fill="#065f46" opacity="0.35" />
        <ellipse cx="44" cy="138" rx="44" ry="14" fill="#10b981" opacity="0.45" transform="rotate(-18 44 138)" />
        <ellipse cx="96" cy="134" rx="46" ry="14" fill="#059669" opacity="0.45" transform="rotate(14 96 134)" />
        <ellipse cx="72" cy="120" rx="40" ry="12" fill="#34d399" opacity="0.4" />
      </svg>
    );
  }

  if (backdropId === 'castle_adventure') {
    return (
      <svg
        aria-hidden="true"
        className="absolute inset-0 w-full h-full pointer-events-none select-none"
        viewBox="0 0 800 320"
        preserveAspectRatio="xMidYMid slice"
      >
        {/* Rainbow arc */}
        <path d="M120 265 A280 200 0 0 1 680 265" fill="none" stroke="#f472b6" strokeWidth="10" opacity="0.3" />
        <path d="M132 265 A268 190 0 0 1 668 265" fill="none" stroke="#fbbf24" strokeWidth="10" opacity="0.3" />
        <path d="M144 265 A256 180 0 0 1 656 265" fill="none" stroke="#38bdf8" strokeWidth="10" opacity="0.3" />
        {/* Castle silhouette */}
        <rect x="560" y="140" width="44" height="125" fill="#6366f1" opacity="0.3" />
        <polygon points="554,140 582,92 610,140" fill="#4f46e5" opacity="0.38" />
        <rect x="655" y="155" width="44" height="110" fill="#6366f1" opacity="0.3" />
        <polygon points="649,155 677,112 705,155" fill="#4f46e5" opacity="0.38" />
        <rect x="604" y="175" width="52" height="90" fill="#818cf8" opacity="0.32" />
        {/* Meadow hills */}
        <path d="M0 245 Q220 205 460 250 T800 235 L800 320 L0 320 Z" fill="#6366f1" opacity="0.18" />
        {/* Fluffy clouds */}
        <g fill="#ffffff" opacity="0.7">
          <circle cx="130" cy="68" r="22" />
          <circle cx="156" cy="62" r="28" />
          <circle cx="186" cy="70" r="20" />
        </g>
      </svg>
    );
  }

  // Default: treehouse club
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none select-none"
      viewBox="0 0 800 320"
      preserveAspectRatio="xMidYMid slice"
    >
      {/* Sunny sky clouds */}
      <g fill="#ffffff" opacity="0.78">
        <circle cx="110" cy="58" r="22" />
        <circle cx="138" cy="52" r="28" />
        <circle cx="168" cy="60" r="20" />
        <circle cx="620" cy="68" r="18" />
        <circle cx="645" cy="60" r="24" />
        <circle cx="674" cy="68" r="18" />
      </g>
      {/* Warm Sun */}
      <circle cx="715" cy="58" r="28" fill="#fde047" opacity="0.82" />
      {/* Rolling green hills */}
      <path d="M0 235 Q180 185 380 235 T800 220 L800 320 L0 320 Z" fill="#4ade80" opacity="0.32" />
      <path d="M0 264 Q260 228 540 268 T800 255 L800 320 L0 320 Z" fill="#16a34a" opacity="0.25" />
      {/* Treehouse platform silhouette */}
      <rect x="78" y="160" width="22" height="120" rx="6" fill="#92400e" opacity="0.3" />
      <circle cx="88" cy="128" r="46" fill="#22c55e" opacity="0.3" />
      <rect x="46" y="156" width="84" height="14" rx="5" fill="#b45309" opacity="0.32" />
      {/* Small bushes */}
      <circle cx="695" cy="272" r="28" fill="#15803d" opacity="0.22" />
      <circle cx="732" cy="276" r="22" fill="#16a34a" opacity="0.25" />
    </svg>
  );
}
