interface OrbitLogoProps {
  size?: number;
}

export function OrbitLogo({ size = 40 }: OrbitLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
    >
      <defs>
        <radialGradient id="op-sphere" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#5C8CF2" />
          <stop offset="38%" stopColor="#2B59C3" />
          <stop offset="82%" stopColor="#1A3B8E" />
          <stop offset="100%" stopColor="#112863" />
        </radialGradient>
        <linearGradient id="op-ring-silver" x1="6" y1="48" x2="58" y2="16" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#8E96A0" />
          <stop offset="30%" stopColor="#E6EBF0" />
          <stop offset="55%" stopColor="#FFFFFF" />
          <stop offset="78%" stopColor="#AEB6C0" />
          <stop offset="100%" stopColor="#6D7680" />
        </linearGradient>
        <linearGradient id="op-ring-back" x1="10" y1="40" x2="54" y2="20" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#5A636E" />
          <stop offset="50%" stopColor="#9FA8B3" />
          <stop offset="100%" stopColor="#535B66" />
        </linearGradient>
      </defs>

      {/* Rear half of metallic silver orbital ring */}
      <path
        d="M8.5 41.5C3.5 34.5 14 23 29.5 17C44.5 11.2 58 12.2 60 19.5"
        stroke="url(#op-ring-back)"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.85"
      />

      {/* 3D Cobalt Blue Sphere */}
      <circle cx="32" cy="31" r="21" fill="url(#op-sphere)" />

      {/* Subtle rim specular highlight */}
      <ellipse
        cx="25"
        cy="20"
        rx="8"
        ry="4.5"
        transform="rotate(-24 25 20)"
        fill="white"
        opacity="0.22"
      />

      {/* Front silver orbital ring sweeping cleanly beneath the OP monogram */}
      <path
        d="M59.2 19.5C61.8 26.8 50.8 39 35.8 45.2C20.5 51.5 6.8 50.2 5.2 42.5C4.8 40.7 5.8 38.8 7.5 37.2"
        stroke="url(#op-ring-silver)"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d="M59.2 19.5C61.8 26.8 50.8 39 35.8 45.2C20.5 51.5 6.8 50.2 5.2 42.5"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.6"
      />

      {/* Unobstructed crisp white OP monogram */}
      <text
        x="32"
        y="34.5"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
        fontSize="19"
        fontWeight="800"
        letterSpacing="-0.04em"
        style={{ filter: 'drop-shadow(0 1px 2px rgba(10, 22, 60, 0.5))' }}
      >
        OP
      </text>
    </svg>
  );
}
