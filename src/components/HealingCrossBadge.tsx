interface HealingCrossBadgeProps {
  size?: number;
  className?: string;
}

export function HealingCrossBadge({ size = 32, className = '' }: HealingCrossBadgeProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="healHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4ADE80" />
          <stop offset="55%" stopColor="#22C55E" />
          <stop offset="100%" stopColor="#16A34A" />
        </linearGradient>
      </defs>
      {/* Glowing soft outer heart aura */}
      <path
        d="M20 35.5C20 35.5 5 26 5 15C5 9.8 9.2 5.8 14.1 5.8C16.9 5.8 19 7.1 20 8.9C21 7.1 23.1 5.8 25.9 5.8C30.8 5.8 35 9.8 35 15C35 26 20 35.5 20 35.5Z"
        fill="url(#healHeartGrad)"
        stroke="#FFFFFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      {/* Crisp white health plus cross */}
      <rect x="17.2" y="13.2" width="5.6" height="13.6" rx="2" fill="#FFFFFF" />
      <rect x="13.2" y="17.2" width="13.6" height="5.6" rx="2" fill="#FFFFFF" />
    </svg>
  );
}
