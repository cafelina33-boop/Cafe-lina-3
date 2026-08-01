import React from 'react';

interface CareLandLogoProps {
  className?: string;
  size?: number; // Size of the SVG icon in pixels
  showText?: boolean;
  isDark?: boolean;
  inline?: boolean;
}

export const CareLandLogo: React.FC<CareLandLogoProps> = ({
  className = '',
  size = 48,
  showText = true,
  isDark = false,
  inline = false,
}) => {
  // SVG Icon representing the CAFE LINA circular badge with interlocking LC monogram & steaming cup
  const logoIcon = (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="flex-shrink-0 select-none drop-shadow-sm"
    >
      <defs>
        {/* Curved Path for Top CAFE text */}
        <path id="cafeArc" d="M 36,100 A 64,64 0 0,1 164,100" />
        {/* Curved Path for Bottom LINA text */}
        <path id="linaArc" d="M 164,100 A 64,64 0 0,1 36,100" />
      </defs>

      {/* Outer Maroon Border Ring */}
      <circle cx="100" cy="100" r="92" fill="#FFF8F6" stroke="#7A1A1E" strokeWidth="10" />

      {/* Top Arched Text: CAFE */}
      <text fill="#7A1A1E" fontSize="25" fontWeight="900" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="3">
        <textPath href="#cafeArc" startOffset="50%" textAnchor="middle">
          CAFE
        </textPath>
      </text>

      {/* Bottom Arched Text: LINA */}
      <text fill="#7A1A1E" fontSize="27" fontWeight="900" fontFamily="Arial, Helvetica, sans-serif" letterSpacing="3">
        <textPath href="#linaArc" startOffset="50%" textAnchor="middle">
          LINA
        </textPath>
      </text>

      {/* Center Monogram: Steaming Coffee Cup + L + C */}
      <g fill="#7A1A1E" stroke="#7A1A1E">
        {/* 1. Steam Lines */}
        <path
          d="M 94,52 C 92,46 97,42 95,36 M 101,52 C 99,46 104,42 102,36"
          stroke="#7A1A1E"
          strokeWidth="2.8"
          strokeLinecap="round"
          fill="none"
        />

        {/* 2. Coffee Cup */}
        <path
          d="M 80,58 H 114 L 110,75 C 108,82 104,85 97,85 C 90,85 86,82 84,75 Z"
          fill="#7A1A1E"
          stroke="none"
        />
        {/* Cup Handle */}
        <path
          d="M 112,61 C 121,61 121,75 110,77"
          stroke="#7A1A1E"
          strokeWidth="3.2"
          fill="none"
          strokeLinecap="round"
        />

        {/* 3. Letter 'L' (Serif Monogram) */}
        {/* Top serif */}
        <path d="M 68,82 H 88 V 86 H 68 Z" fill="#7A1A1E" stroke="none" />
        {/* Main stem */}
        <path d="M 74,86 H 82 V 120 H 74 Z" fill="#7A1A1E" stroke="none" />
        {/* Bottom base foot */}
        <path d="M 68,120 H 108 V 126 H 68 Z" fill="#7A1A1E" stroke="none" />

        {/* 4. Letter 'C' (Interlocking Serif Crescent) */}
        <path
          d="M 126,92 C 112,82 88,96 88,114 C 88,134 112,148 128,134 C 132,130 131,124 125,124 C 121,124 118,127 115,129 C 102,137 96,124 96,114 C 96,100 110,91 121,98 C 124,100 127,96 126,92 Z"
          fill="#7A1A1E"
          stroke="none"
        />
      </g>
    </svg>
  );

  if (!showText) {
    return <div className={`inline-flex items-center justify-center ${className}`}>{logoIcon}</div>;
  }

  return (
    <div className={`inline-flex items-center ${inline ? 'inline-flex' : 'flex'} space-x-3 group ${className}`}>
      {/* Logo Icon */}
      <div className="transition-transform duration-300 group-hover:scale-105">
        {logoIcon}
      </div>

      {/* Logo Text Side */}
      <div className="flex flex-col text-left">
        {/* CAFE LINA */}
        <span 
          className={`font-serif font-extrabold tracking-tight text-2xl sm:text-3xl leading-none transition-colors duration-300 ${
            isDark 
              ? 'text-white' 
              : 'text-[#7A1A1E] dark:text-white'
          }`}
          style={{ fontFamily: 'Georgia, serif, "Times New Roman"' }}
        >
          CAFE LINA
        </span>
        
        {/* Separator Line */}
        <div className="h-[2px] bg-[#7A1A1E] dark:bg-amber-500 w-full my-1 rounded-full" />
        
        {/* FINE COFFEE & DINING */}
        <span 
          className={`font-sans font-bold text-[9px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.28em] leading-none text-amber-800 dark:text-amber-400 uppercase`}
        >
          Fine Coffee & Dining
        </span>
      </div>
    </div>
  );
};
