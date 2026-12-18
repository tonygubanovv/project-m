import React from 'react';

/**
 * Artistic abstract silk ribbons + layered watercolor irises & tulips backdrop.
 */
export const BotanicalBackdrop: React.FC = () => {
  return (
    <div className="botanical-backdrop" aria-hidden="true">
      {/* Abstract flowing silk waves */}
      <svg
        className="silk-waves"
        viewBox="0 0 800 1200"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="silkGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#d8b589" stopOpacity="0.22" />
            <stop offset="50%" stopColor="#9d7ce0" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.18" />
          </linearGradient>
          <linearGradient id="silkViolet" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#a78bfa" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#e5c396" stopOpacity="0.06" />
          </linearGradient>
        </defs>

        <path
          d="M-120 220 C140 110, 420 340, 920 140"
          stroke="url(#silkGold)"
          strokeWidth="1.8"
        />
        <path
          d="M-100 250 C160 150, 440 370, 940 175"
          stroke="url(#silkViolet)"
          strokeWidth="1.2"
        />
        <path
          d="M-120 960 C220 820, 520 1040, 920 880"
          stroke="url(#silkGold)"
          strokeWidth="1.6"
        />
        <path
          d="M-80 995 C240 865, 540 1075, 940 915"
          stroke="url(#silkViolet)"
          strokeWidth="1.1"
        />
      </svg>

      {/* Top-right: Painterly Iris & Tulip abstract cluster */}
      <svg
        className="botanical-svg botanical-top-right"
        viewBox="0 0 360 400"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="irisWash1" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#9d7ce0" stopOpacity="0.42" />
            <stop offset="60%" stopColor="#c4b5fd" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#9d7ce0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="tulipWash1" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="228" cy="128" rx="105" ry="90" fill="url(#irisWash1)" />
        <ellipse cx="145" cy="185" rx="78" ry="85" fill="url(#tulipWash1)" />

        {/* Stylized Iris */}
        <path d="M238 380 C234 288, 230 212, 224 148" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
        <path
          d="M224 148 C196 108, 196 62, 224 42 C252 62, 252 108, 224 148 Z"
          fill="rgba(157, 124, 224, 0.18)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M224 146 C178 140, 154 168, 170 196 C192 210, 214 182, 224 146 Z"
          fill="rgba(139, 92, 246, 0.14)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M224 146 C268 140, 294 168, 276 196 C256 210, 234 182, 224 146 Z"
          fill="rgba(255, 255, 255, 0.36)"
          stroke="currentColor"
          strokeWidth="1"
        />

        {/* Stylized White Tulip */}
        <path d="M156 390 C152 315, 146 252, 140 198" stroke="currentColor" strokeWidth="1.05" opacity="0.65" />
        <path
          d="M140 198 C114 182, 110 138, 132 114 C140 130, 144 155, 140 198 Z"
          fill="rgba(255, 255, 255, 0.48)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M140 198 C166 182, 170 138, 148 114 C140 130, 136 155, 140 198 Z"
          fill="rgba(255, 255, 255, 0.36)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M140 198 C124 172, 128 130, 140 108 C152 130, 156 172, 140 198 Z"
          fill="rgba(167, 139, 250, 0.1)"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {/* Bottom-left: Painterly Tulip & Iris mirror cluster */}
      <svg
        className="botanical-svg botanical-bottom-left"
        viewBox="0 0 320 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="irisWash2" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stopColor="#8b6ad6" stopOpacity="0.36" />
            <stop offset="100%" stopColor="#8b6ad6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="105" cy="170" rx="95" ry="90" fill="url(#irisWash2)" />

        <path d="M96 355 C99 282, 103 220, 108 166" stroke="currentColor" strokeWidth="1.1" opacity="0.7" />
        <path
          d="M108 166 C82 148, 78 106, 100 84 C108 100, 112 124, 108 166 Z"
          fill="rgba(157, 124, 224, 0.18)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M108 166 C134 148, 138 106, 116 84 C108 100, 104 124, 108 166 Z"
          fill="rgba(255, 255, 255, 0.4)"
          stroke="currentColor"
          strokeWidth="1"
        />
        <path
          d="M108 166 C92 142, 96 100, 108 78 C120 100, 124 142, 108 166 Z"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
};
