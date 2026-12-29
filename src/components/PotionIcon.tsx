import type { PotionColor } from '../types';
import { POTION_STYLES } from '../utils/gameState';

interface PotionIconProps {
  color: PotionColor;
  size?: number;
  taken?: boolean;
  className?: string;
}

export function PotionIcon({ color, size = 36, taken = false, className = '' }: PotionIconProps) {
  const palette = POTION_STYLES[color];
  const liquidColor = taken ? '#6EE7B7' : palette.bottle;
  const strokeColor = '#4A2538';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Cork */}
      <rect x="19" y="5" width="10" height="6" rx="2.5" fill="#E3B386" stroke={strokeColor} strokeWidth="2.4" />
      {/* Bottle neck rim */}
      <rect x="17" y="10" width="14" height="4.5" rx="2.2" fill="#FFF8FB" stroke={strokeColor} strokeWidth="2.4" />
      {/* Glass body */}
      <path
        d="M19 14.5H29L35.2 25.5C38 30.5 34.4 39.5 28.5 41H19.5C13.6 39.5 10 30.5 12.8 25.5L19 14.5Z"
        fill="#FFFFFF"
        stroke={strokeColor}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Potion liquid */}
      <path
        d="M14.2 27.2C17.5 25.6 21 28.2 24.5 26.8C28 25.4 31.2 26.4 33.8 27.4C35.4 31.8 32.8 37.8 28 39H20C15.2 37.8 12.6 31.8 14.2 27.2Z"
        fill={liquidColor}
        opacity={taken ? 0.92 : 0.95}
      />
      {/* Soft bottle glass reflection */}
      <path
        d="M16.8 22.5C15.6 25 15.2 27.5 15.6 29.8"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Tiny heart or healing cross inside liquid */}
      {taken ? (
        <g>
          <rect x="22.4" y="30" width="3.2" height="8" rx="1.2" fill="#FFFFFF" />
          <rect x="20" y="32.4" width="8" height="3.2" rx="1.2" fill="#FFFFFF" />
        </g>
      ) : (
        <path
          d="M24 36.2C24 36.2 19.6 33.3 19.6 30.6C19.6 29.2 20.7 28.2 22 28.2C22.9 28.2 23.6 28.7 24 29.3C24.4 28.7 25.1 28.2 26 28.2C27.3 28.2 28.4 29.2 28.4 30.6C28.4 33.3 24 36.2 24 36.2Z"
          fill="#FFFFFF"
          opacity="0.92"
        />
      )}
      {/* Sparkle top right */}
      <path
        d="M36.5 13.5L37.4 16L39.9 16.9L37.4 17.8L36.5 20.3L35.6 17.8L33.1 16.9L35.6 16L36.5 13.5Z"
        fill={palette.cap}
      />
    </svg>
  );
}
