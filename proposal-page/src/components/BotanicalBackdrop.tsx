import React from 'react';

/**
 * Delicate botanical line-art & soft-wash vector illustrations of Marina's
 * favorite flowers (white & violet irises and tulips) framing the background.
 */
export const BotanicalBackdrop: React.FC = () => {
  return (
    <div className="botanical-backdrop" aria-hidden="true">
      {/* Top-right: Iris & Tulip botanical cluster */}
      <svg
        className="botanical-svg botanical-top-right"
        viewBox="0 0 360 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="violetGlow" cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor="#9d7ce0" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#9d7ce0" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="ivoryGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Soft watercolor washes */}
        <circle cx="220" cy="140" r="95" fill="url(#violetGlow)" />
        <circle cx="145" cy="195" r="75" fill="url(#ivoryGlow)" />

        {/* Iris (top right) */}
        <path
          d="M235 390 C232 300, 228 220, 222 155"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M222 155 C200 120, 198 78, 222 58 C246 78, 244 120, 222 155 Z"
          fill="rgba(157, 124, 224, 0.16)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <path
          d="M222 152 C185 148, 162 172, 174 198 C192 210, 214 185, 222 152 Z"
          fill="rgba(157, 124, 224, 0.12)"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M222 152 C258 148, 282 174, 268 200 C250 212, 230 185, 222 152 Z"
          fill="rgba(255, 255, 255, 0.28)"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M222 145 C208 115, 212 95, 222 86 C232 95, 236 115, 222 145 Z"
          stroke="currentColor"
          strokeWidth="0.9"
          opacity="0.7"
        />

        {/* Tulip (beside iris) */}
        <path
          d="M158 405 C154 330, 148 265, 142 208"
          stroke="currentColor"
          strokeWidth="1.15"
          strokeLinecap="round"
        />
        <path
          d="M142 208 C118 192, 114 150, 134 128 C142 142, 146 165, 142 208 Z"
          fill="rgba(255, 255, 255, 0.35)"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M142 208 C166 192, 170 150, 150 128 C142 142, 138 165, 142 208 Z"
          fill="rgba(255, 255, 255, 0.25)"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M142 208 C126 184, 130 142, 142 122 C154 142, 158 184, 142 208 Z"
          fill="rgba(157, 124, 224, 0.1)"
          stroke="currentColor"
          strokeWidth="1.1"
        />

        {/* Flowing botanical leaves */}
        <path
          d="M232 365 C270 310, 295 260, 305 215 C280 250, 254 300, 232 365 Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.65"
        />
        <path
          d="M154 380 C122 330, 102 285, 96 248 C118 282, 138 325, 154 380 Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.65"
        />
      </svg>

      {/* Bottom-left: Tulip & Iris mirror cluster */}
      <svg
        className="botanical-svg botanical-bottom-left"
        viewBox="0 0 320 380"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="violetGlowBL" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#8b6ad6" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#8b6ad6" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="110" cy="180" r="88" fill="url(#violetGlowBL)" />

        {/* Tulip */}
        <path
          d="M95 370 C98 295, 102 230, 108 175"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M108 175 C84 158, 80 116, 100 94 C108 108, 112 132, 108 175 Z"
          fill="rgba(157, 124, 224, 0.16)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <path
          d="M108 175 C132 158, 136 116, 116 94 C108 108, 104 132, 108 175 Z"
          fill="rgba(255, 255, 255, 0.3)"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <path
          d="M108 175 C92 150, 96 108, 108 88 C120 108, 124 150, 108 175 Z"
          stroke="currentColor"
          strokeWidth="1.1"
        />

        {/* Small iris bud */}
        <path
          d="M168 370 C172 308, 178 258, 185 215"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M185 215 C168 190, 170 158, 185 142 C200 158, 202 190, 185 215 Z"
          fill="rgba(255, 255, 255, 0.32)"
          stroke="currentColor"
          strokeWidth="1.1"
        />
        <path
          d="M185 215 C158 214, 148 232, 160 248 C174 252, 182 234, 185 215 Z"
          fill="rgba(157, 124, 224, 0.14)"
          stroke="currentColor"
          strokeWidth="1.05"
        />

        {/* Leaf */}
        <path
          d="M98 340 C66 290, 48 242, 42 204 C64 238, 82 285, 98 340 Z"
          stroke="currentColor"
          strokeWidth="1"
          opacity="0.6"
        />
      </svg>
    </div>
  );
};
