import React from 'react';

/**
 * Friends emblem: four hands joining one over another in a circle,
 * rendered in Claude's warm terracotta & charcoal palette.
 */
export function FriendsLogo({ size = 36, showBackground = true }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Friends Logo"
      style={{ flexShrink: 0 }}
    >
      {showBackground && (
        <rect
          x="16"
          y="16"
          width="480"
          height="480"
          rx="116"
          fill="var(--logo-bg, #FAF9F5)"
          stroke="var(--border-subtle, #E3DED2)"
          strokeWidth="12"
        />
      )}
      <g transform="translate(256, 256)">
        <circle cx="0" cy="0" r="88" stroke="#D97757" strokeWidth="10" strokeOpacity="0.24" />
        {[
          { rot: 0, fill: '#D97757', cuff: '#2F2D2A' },
          { rot: 90, fill: '#E38E70', cuff: '#5E5A54' },
          { rot: 180, fill: '#C76342', cuff: '#2F2D2A' },
          { rot: 270, fill: '#EAA48B', cuff: '#5E5A54' }
        ].map(({ rot, fill, cuff }) => (
          <g key={rot} transform={`rotate(${rot})`}>
            <path
              d="M -28 -142 C -12 -156, 18 -154, 34 -136 L 86 -78 C 98 -64, 96 -42, 82 -30 C 68 -18, 46 -20, 34 -34 L -12 -86 C -18 -92, -26 -86, -22 -78 L 12 -32 C 20 -20, 14 -6, 0 -4 C -12 -2, -24 -10, -32 -22 L -66 -74 C -82 -98, -72 -130, -28 -142 Z"
              fill={fill}
              stroke="var(--logo-bg, #FAF9F5)"
              strokeWidth="9"
              strokeLinejoin="round"
            />
            <rect
              x="-46"
              y="-168"
              width="52"
              height="28"
              rx="12"
              transform="rotate(-14)"
              fill={cuff}
              stroke="var(--logo-bg, #FAF9F5)"
              strokeWidth="7"
            />
          </g>
        ))}
        <circle cx="0" cy="0" r="22" fill="var(--logo-bg, #FAF9F5)" stroke="#D97757" strokeWidth="7" />
      </g>
    </svg>
  );
}
