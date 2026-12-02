import React from 'react';

const SKIN_TONES = ['#E5B89B', '#D59C79', '#C68663', '#F0C7AE', '#AD7453'];
const HAIR_TONES = ['#241A15', '#3E2723', '#151922', '#5C3A28', '#2F3640'];
const SUIT_TONES = ['#2B3A2D', '#233B2E', '#2A3F4D', '#4A3828', '#334236'];

function hashString(str = 'User') {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Deterministic pixel-art Minecraft-inspired character avatar.
 * Renders a crisp 8x8 voxel portrait with role-aware accents and optional glasses.
 */
export default function PixelAvatar({ name = 'User', role = 'USER', size = 'md', className = '' }) {
  const hash = hashString(name || 'User');
  const skin = SKIN_TONES[hash % SKIN_TONES.length];
  const hair = role === 'TENANT_ADMIN' && hash % 3 === 0 ? '#DDE6EB' : HAIR_TONES[(hash >> 3) % HAIR_TONES.length];
  const suit = SUIT_TONES[(hash >> 6) % SUIT_TONES.length];
  const hasGlasses = (hash >> 9) % 3 === 0;
  const isAdmin = role === 'TENANT_ADMIN';

  const sizeClasses = {
    xs: 'h-6 w-6',
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border ${
        isAdmin
          ? 'border-ow-grass/60 bg-ow-elevated'
          : 'border-ow-lightBorder dark:border-ow-stone/40 bg-ow-lightElevated dark:bg-ow-elevated'
      } ${sizeClasses[size] || sizeClasses.md} ${className}`}
      title={`${name} (${role})`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 8 8" shapeRendering="crispEdges" className="h-full w-full">
        {/* Background sky/forest tint */}
        <rect width="8" height="8" fill={isAdmin ? '#172319' : '#202D23'} />
        {/* Shoulders / formal jacket */}
        <rect x="1" y="6" width="6" height="2" fill={suit} />
        <rect x="3" y="6" width="2" height="2" fill="#F1F4EA" />
        <rect x="3" y="7" width="2" height="1" fill={isAdmin ? '#78BE4B' : '#36A66B'} />
        {/* Face */}
        <rect x="2" y="2" width="4" height="4" fill={skin} />
        {/* Hair */}
        <rect x="2" y="1" width="4" height="1" fill={hair} />
        <rect x="1" y="2" width="1" height="2" fill={hair} />
        <rect x="6" y="2" width="1" height="2" fill={hair} />
        {/* Eyes */}
        <rect x="2" y="3" width="1" height="1" fill="#162118" />
        <rect x="5" y="3" width="1" height="1" fill="#162118" />
        {/* Optional glasses */}
        {hasGlasses && (
          <>
            <rect x="2" y="3" width="1" height="1" fill="#59BCEB" opacity="0.65" />
            <rect x="5" y="3" width="1" height="1" fill="#59BCEB" opacity="0.65" />
            <rect x="3" y="3" width="2" height="1" fill="#111912" opacity="0.5" />
          </>
        )}
        {/* Friendly smile */}
        <rect x="3" y="5" width="2" height="1" fill="#8C4B42" />
      </svg>
    </div>
  );
}

