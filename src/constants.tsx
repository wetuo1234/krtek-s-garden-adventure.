
import React from 'react';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const PLAYER_SIZE = 60;
export const FOOD_SIZE = 40;
export const ENEMY_SIZE = 80;
export const JUMP_FORCE = 10; // Reduced from 12 to make jumps feel tighter
export const GRAVITY = 0.6;
export const PLAYER_SPEED = 5;

export const KrtekSVG = ({ z, isBurrowed, style }: { z: number; isBurrowed: boolean; style?: React.CSSProperties }) => {
  // When burrowed (moving), Krtek's body is hidden, only the dirt mound is visible.
  if (isBurrowed && z === 0) {
    return (
      <svg width={PLAYER_SIZE} height={PLAYER_SIZE} viewBox="0 0 100 100" style={style}>
        {/* Dirt Mound - No mole body visible */}
        <path d="M5 95 Q50 35 95 95 Z" fill="#5D4037" />
        <path d="M20 90 Q50 60 80 90 Z" fill="#795548" />
        <circle cx="45" cy="80" r="2.5" fill="#3E2723" />
        <circle cx="55" cy="82" r="2.5" fill="#3E2723" />
        <circle cx="35" cy="85" r="2" fill="#3E2723" />
        <circle cx="65" cy="84" r="2" fill="#3E2723" />
      </svg>
    );
  }

  // When jumping or idle, show the authentic Krtek
  return (
    <svg width={PLAYER_SIZE} height={PLAYER_SIZE} viewBox="0 0 100 100" style={{ ...style, transform: `${style?.transform || ''} translateY(${-z}px)` }}>
      <ellipse cx="50" cy="95" rx={35 - z/5} ry={8 - z/10} fill="rgba(0,0,0,0.15)" />
      {/* Body */}
      <path d="M25 80 Q25 15 50 15 Q75 15 75 80 Q75 95 50 95 Q25 95 25 80" fill="#262626" />
      <ellipse cx="50" cy="65" rx="22" ry="28" fill="#D9D9D9" />
      {/* 3 Iconic Hairs */}
      <path d="M48 15 Q50 5 52 15" stroke="#262626" strokeWidth="3" fill="none" />
      <path d="M42 18 Q45 8 48 18" stroke="#262626" strokeWidth="3" fill="none" />
      <path d="M52 18 Q55 8 58 18" stroke="#262626" strokeWidth="3" fill="none" />
      {/* Eyes */}
      <ellipse cx="40" cy="40" rx="7" ry="9" fill="white" />
      <ellipse cx="60" cy="40" rx="7" ry="9" fill="white" />
      <circle cx="41" cy="42" r="3" fill="black" />
      <circle cx="61" cy="42" r="3" fill="black" />
      {/* Nose */}
      <circle cx="50" cy="52" r="8" fill="#E63946" />
      <circle cx="47" cy="50" r="2" fill="white" opacity="0.6" />
      {/* Paws */}
      <ellipse cx="22" cy="70" rx="10" ry="14" fill="#D9D9D9" />
      <ellipse cx="78" cy="70" rx="10" ry="14" fill="#D9D9D9" />
    </svg>
  );
};

export const HumanEnemySVG = ({ isSwinging, isAngry, variant, frame, style }: { isSwinging: boolean; isAngry: boolean; variant: number; frame: number; style?: React.CSSProperties }) => {
  const swingAngle = isSwinging ? Math.sin(frame * 0.15) * 90 : 0;
  
  const colors = [
    { shirt: '#3B5998', pants: '#2C3E50', hat: '#5D4037' }, 
    { shirt: '#C0392B', pants: '#34495E', hat: '#2C3E50' }, 
    { shirt: '#27AE60', pants: '#7F8C8D', hat: '#F39C12' }, 
  ];
  const { shirt, pants, hat } = colors[variant % colors.length];
  const faceColor = isAngry ? '#FF7777' : '#FFDBAC';

  return (
    <svg width={ENEMY_SIZE} height={ENEMY_SIZE} viewBox="0 0 120 120" style={style}>
      <ellipse cx="60" cy="110" rx="40" ry="10" fill="rgba(0,0,0,0.1)" />
      <rect x="45" y="90" width="12" height="20" fill={pants} />
      <rect x="63" y="90" width="12" height="20" fill={pants} />
      <rect x="40" y="60" width="40" height="40" rx="8" fill={shirt} />
      <circle cx="60" cy="45" r="22" fill={faceColor} />
      <path d="M35 35 Q60 10 85 35" fill={hat} />
      <g stroke="black" strokeWidth="2" fill="none">
        <path d="M50 42 L55 40" />
        <path d="M70 42 L65 40" />
        <path d={isAngry ? "M52 58 Q60 45 68 58" : "M55 55 Q60 52 65 55"} stroke="#900" />
      </g>
      <g style={{ transform: `rotate(${swingAngle}deg)`, transformOrigin: '50px 75px' }}>
        <rect x="25" y="70" width="30" height="12" rx="6" fill={faceColor} />
        <line x1="10" y1="40" x2="10" y2="100" stroke="#795548" strokeWidth="6" />
        <path d="M-5 45 Q10 20 25 45 L10 50 Z" fill="#7F8C8D" />
      </g>
    </svg>
  );
};

export const SweetPotatoSVG = () => (
  <svg width={FOOD_SIZE} height={FOOD_SIZE} viewBox="0 0 100 100">
    <path d="M15 50 Q10 20 50 15 Q90 20 85 55 Q80 85 50 90 Q20 85 15 50" fill="#A0522D" />
    <circle cx="35" cy="40" r="2" fill="#542B0D" />
    <circle cx="65" cy="65" r="2" fill="#542B0D" />
  </svg>
);

export const StorybookBackground = () => (
  <div className="absolute inset-0 pointer-events-none overflow-hidden">
    <svg width="100%" height="100%" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#87CEEB" />
          <stop offset="100%" stopColor="#E0F7FA" />
        </linearGradient>
      </defs>
      {/* Small Sky sliver */}
      <rect width="800" height="100" fill="url(#skyGrad)" />
      {/* Large Ground area */}
      <rect y="100" width="800" height="500" fill="#7FB34B" />
      <ellipse cx="120" cy="40" rx="30" ry="15" fill="white" opacity="0.7" />
      <circle cx="700" cy="45" r="25" fill="#FFF9C4" />
      {/* Details */}
      <circle cx="200" cy="300" r="4" fill="#F48FB1" opacity="0.8" />
      <circle cx="550" cy="200" r="4" fill="#CE93D8" opacity="0.8" />
      <circle cx="400" cy="500" r="4" fill="#FFAB91" opacity="0.8" />
      <ellipse cx="400" cy="400" rx="80" ry="15" fill="#76A846" opacity="0.2" />
    </svg>
  </div>
);
