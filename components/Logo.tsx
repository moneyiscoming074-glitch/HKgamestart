
import React from 'react';

interface LogoProps {
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({ className = "w-12 h-12" }) => {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 200 200" 
      className={className}
      fill="none"
    >
      <defs>
        <radialGradient id="gradRedYellow" cx="0.5" cy="0.5" r="0.8">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="60%" stopColor="#ef4444" />
        </radialGradient>
      </defs>

      {/* Main Circular Clip */}
      <circle cx="100" cy="100" r="98" stroke="#ef4444" strokeWidth="4" fill="#1f2937" />

      <g clipPath="url(#circleClip)">
          <defs>
              <clipPath id="circleClip">
                  <circle cx="100" cy="100" r="96" />
              </clipPath>
          </defs>
          
          {/* Top Left - Blue - Badminton */}
          <path d="M100 100 L 100 0 A 100 100 0 0 0 0 100 Z" fill="#0ea5e9" />
          
          {/* Top Right - Green - Soccer */}
          <path d="M100 100 L 200 100 A 100 100 0 0 0 100 0 Z" fill="#22c55e" />
          
          {/* Bottom Left - Orange - Basketball */}
          <path d="M100 100 L 0 100 A 100 100 0 0 0 100 200 Z" fill="#f97316" />
          
          {/* Bottom Right - Red/Yellow - Tennis */}
          <path d="M100 100 L 100 200 A 100 100 0 0 0 200 100 Z" fill="url(#gradRedYellow)" />
      </g>

      {/* White Dividers */}
      <path d="M100 2 L 100 198" stroke="white" strokeWidth="3" strokeLinecap="round"/>
      <path d="M2 100 L 198 100" stroke="white" strokeWidth="3" strokeLinecap="round"/>

      {/* --- ICONS --- */}
      
      {/* TL: Shuttlecock */}
      <g transform="translate(35, 35) rotate(-45 25 25) scale(0.9)">
         <path d="M15 40 L35 40 L25 55 Z" fill="white" /> 
         <path d="M15 40 L5 10 M35 40 L45 10 M25 40 L25 10" stroke="white" strokeWidth="3" strokeLinecap="round" />
         <path d="M5 10 Q 25 0 45 10" stroke="white" strokeWidth="2" fill="none" />
      </g>

      {/* TR: Soccer Ball */}
      <g transform="translate(115, 20) scale(0.9)">
         <circle cx="35" cy="35" r="22" stroke="white" strokeWidth="3" fill="none" />
         <path d="M35 15 L45 25 L42 38 L28 38 L25 25 Z" fill="white" />
         <path d="M25 25 L15 22 M45 25 L55 22 M42 38 L50 50 M28 38 L20 50 M35 15 L35 13" stroke="white" strokeWidth="2" />
      </g>

      {/* BL: Basketball */}
      <g transform="translate(20, 115) scale(0.9)">
         <circle cx="35" cy="35" r="22" stroke="white" strokeWidth="3" fill="none" />
         <path d="M13 35 L57 35" stroke="white" strokeWidth="2" />
         <path d="M35 13 L35 57" stroke="white" strokeWidth="2" />
         <path d="M20 20 Q 35 35 50 20" stroke="white" strokeWidth="2" fill="none" />
         <path d="M20 50 Q 35 35 50 50" stroke="white" strokeWidth="2" fill="none" />
      </g>

      {/* BR: Tennis Racket & Ball */}
      <g transform="translate(115, 115) scale(0.85)">
         {/* Racket */}
         <ellipse cx="35" cy="30" rx="18" ry="22" transform="rotate(-45 35 30)" stroke="white" strokeWidth="3" fill="none" />
         <path d="M48 45 L60 58" stroke="white" strokeWidth="5" strokeLinecap="round" />
         <path d="M25 20 L45 40 M45 20 L25 40" stroke="white" strokeWidth="1" />
         {/* Ball */}
         <circle cx="20" cy="55" r="8" fill="#bef264" />
      </g>

      {/* --- CENTER: HK Symbol --- */}
      <circle cx="100" cy="100" r="32" fill="#18181b" stroke="white" strokeWidth="2" />
      <circle cx="100" cy="100" r="28" stroke="#ef4444" strokeWidth="1" fill="none" />
      
      {/* Bauhinia Flower (Stylized) */}
      <g transform="translate(100, 100) scale(0.6)">
         <path 
           d="M0 -35 C 10 -15, 5 -5, 0 0 C -5 -5, -10 -15, 0 -35
              M0 0 C 10 -5, 30 -15, 35 -5 C 25 10, 10 5, 0 0
              M0 0 C 5 10, 15 30, 10 35 C -5 25, -5 10, 0 0
              M0 0 C -5 10, -15 30, -10 35 C 5 25, 5 10, 0 0
              M0 0 C -10 -5, -30 -15, -35 -5 C -25 10, -10 5, 0 0" 
           fill="none" 
           stroke="#ef4444" 
           strokeWidth="4" 
           strokeLinecap="round" 
           strokeLinejoin="round"
         />
         <circle cx="0" cy="0" r="4" fill="white" />
      </g>
    </svg>
  );
};
