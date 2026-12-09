import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Vintage Cajal-inspired fine line-art neuron illustration that sways slowly
 * inside the hero watercolour wash.
 */
export const NeuronIllustration: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <svg
      viewBox="0 0 360 320"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`animate-neuron-sway select-none pointer-events-none ${className}`}
    >
      {/* Subtle scientific plate measurement ticks & faint arc */}
      <path
        d="M 48 258 A 145 145 0 0 1 302 68"
        stroke="#f3ead4"
        strokeOpacity="0.16"
        strokeWidth="0.75"
        strokeDasharray="3 6"
      />
      <circle cx="152" cy="146" r="56" stroke="#f3ead4" strokeOpacity="0.12" strokeWidth="0.7" />

      {/* Apical dendrite (upper crown) */}
      <g stroke="#f3ead4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M 152 132 C 150 105, 146 82, 134 52" strokeWidth="1.45" strokeOpacity="0.88" />
        <path d="M 144 92 C 128 74, 108 66, 86 58" strokeWidth="1.05" strokeOpacity="0.78" />
        <path d="M 114 70 C 106 54, 102 38, 96 22" strokeWidth="0.8" strokeOpacity="0.66" />
        <path d="M 102 64 C 84 62, 70 68, 52 74" strokeWidth="0.75" strokeOpacity="0.58" />
        <path d="M 140 68 C 148 48, 162 34, 178 20" strokeWidth="0.95" strokeOpacity="0.76" />
        <path d="M 154 44 C 152 32, 146 22, 142 12" strokeWidth="0.7" strokeOpacity="0.6" />
        <path d="M 162 35 C 176 34, 190 30, 206 24" strokeWidth="0.75" strokeOpacity="0.58" />
        <path d="M 134 52 C 124 38, 118 28, 116 14" strokeWidth="0.8" strokeOpacity="0.68" />
        <path d="M 149 112 C 166 96, 184 82, 208 68" strokeWidth="1.0" strokeOpacity="0.76" />
        <path d="M 182 84 C 188 68, 198 56, 212 44" strokeWidth="0.75" strokeOpacity="0.62" />
        <path d="M 192 78 C 208 78, 222 76, 238 68" strokeWidth="0.7" strokeOpacity="0.55" />

        {/* Basal dendrites (left & lower left) */}
        <path d="M 138 150 C 114 148, 88 138, 62 124" strokeWidth="1.2" strokeOpacity="0.84" />
        <path d="M 96 140 C 82 126, 70 112, 54 102" strokeWidth="0.8" strokeOpacity="0.65" />
        <path d="M 84 134 C 66 138, 50 144, 34 152" strokeWidth="0.75" strokeOpacity="0.58" />
        <path d="M 140 162 C 118 178, 96 198, 72 220" strokeWidth="1.15" strokeOpacity="0.82" />
        <path d="M 106 188 C 86 192, 66 194, 46 200" strokeWidth="0.8" strokeOpacity="0.65" />
        <path d="M 90 202 C 84 220, 80 236, 76 254" strokeWidth="0.75" strokeOpacity="0.58" />
        <path d="M 148 168 C 142 194, 134 218, 122 246" strokeWidth="1.05" strokeOpacity="0.76" />
        <path d="M 138 206 C 126 218, 112 228, 98 238" strokeWidth="0.75" strokeOpacity="0.58" />
        <path d="M 132 222 C 140 240, 146 256, 150 274" strokeWidth="0.7" strokeOpacity="0.54" />

        {/* Upper right dendrite */}
        <path d="M 164 138 C 186 128, 212 118, 240 108" strokeWidth="1.1" strokeOpacity="0.82" />
        <path d="M 206 120 C 218 106, 232 96, 250 86" strokeWidth="0.8" strokeOpacity="0.62" />
        <path d="M 218 116 C 234 120, 248 124, 266 124" strokeWidth="0.7" strokeOpacity="0.55" />

        {/* Long sweeping axon extending to lower right */}
        <path
          d="M 165 157 C 194 174, 218 192, 244 212 C 266 228, 286 244, 308 262"
          strokeWidth="1.4"
          strokeOpacity="0.88"
        />
        {/* Delicate myelin sheath outlines along axon */}
        <ellipse
          cx="197"
          cy="178"
          rx="14"
          ry="4.2"
          transform="rotate(33 197 178)"
          strokeWidth="0.85"
          strokeOpacity="0.58"
          fill="#f3ead4"
          fillOpacity="0.06"
        />
        <ellipse
          cx="233"
          cy="204"
          rx="15"
          ry="4.2"
          transform="rotate(36 233 204)"
          strokeWidth="0.85"
          strokeOpacity="0.58"
          fill="#f3ead4"
          fillOpacity="0.06"
        />
        <ellipse
          cx="269"
          cy="231"
          rx="14"
          ry="4"
          transform="rotate(37 269 231)"
          strokeWidth="0.85"
          strokeOpacity="0.55"
          fill="#f3ead4"
          fillOpacity="0.06"
        />

        {/* Axon collateral & terminal arbors */}
        <path d="M 250 216 C 266 204, 284 196, 304 190" strokeWidth="0.85" strokeOpacity="0.68" />
        <path d="M 284 196 C 296 184, 308 176, 322 170" strokeWidth="0.7" strokeOpacity="0.54" />
        <path d="M 308 262 C 322 258, 334 252, 346 244" strokeWidth="0.85" strokeOpacity="0.72" />
        <path d="M 308 262 C 322 272, 334 282, 344 294" strokeWidth="0.85" strokeOpacity="0.72" />
        <path d="M 308 262 C 306 278, 302 292, 294 306" strokeWidth="0.8" strokeOpacity="0.65" />

        {/* Soma (pyramidal cell body) */}
        <path
          d="M 152 130 C 160 135, 169 144, 167 156 C 164 167, 152 172, 142 166 C 133 160, 134 146, 141 138 C 145 133, 149 131, 152 130 Z"
          strokeWidth="1.6"
          strokeOpacity="0.95"
          fill="#f3ead4"
          fillOpacity="0.12"
        />
        {/* Nucleus & nucleolus */}
        <circle
          cx="151"
          cy="151"
          r="7.2"
          strokeWidth="1.0"
          strokeOpacity="0.85"
          fill="#f3ead4"
          fillOpacity="0.16"
        />
        <circle cx="151" cy="151" r="2.2" fill="#f3ead4" fillOpacity="0.9" stroke="none" />

        {/* Synaptic bouton dots at branch tips */}
        <g fill="#f3ead4" fillOpacity="0.78" stroke="none">
          <circle cx="96" cy="22" r="1.8" />
          <circle cx="178" cy="20" r="2" />
          <circle cx="206" cy="24" r="1.6" />
          <circle cx="86" cy="58" r="1.7" />
          <circle cx="238" cy="68" r="1.6" />
          <circle cx="250" cy="86" r="1.8" />
          <circle cx="62" cy="124" r="1.8" />
          <circle cx="34" cy="152" r="1.6" />
          <circle cx="46" cy="200" r="1.6" />
          <circle cx="72" cy="220" r="1.8" />
          <circle cx="122" cy="246" r="1.8" />
          <circle cx="304" cy="190" r="1.7" />
          <circle cx="346" cy="244" r="1.9" />
          <circle cx="344" cy="294" r="1.9" />
          <circle cx="294" cy="306" r="1.7" />
        </g>
      </g>
    </svg>
  );
};

/**
 * Multi-layered organic wavy watercolour edge melting the hero wash seamlessly
 * into the continuous aged paper sheet below.
 */
export const HeroWaveEdge: React.FC = () => {
  return (
    <div className="relative -mb-px w-full overflow-hidden leading-none" aria-hidden="true">
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block h-14 w-full sm:h-20 md:h-24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,42 C180,96 340,14 540,56 C760,102 940,18 1170,64 C1300,88 1390,56 1440,42 L1440,120 L0,120 Z"
          fill="var(--paper)"
          fillOpacity="0.34"
        />
        <path
          d="M0,66 C210,24 410,108 640,62 C870,16 1080,102 1280,58 C1360,42 1410,54 1440,62 L1440,120 L0,120 Z"
          fill="var(--paper)"
          fillOpacity="0.58"
        />
        <path
          d="M0,84 C190,46 390,112 630,78 C870,44 1090,108 1310,70 C1375,58 1415,64 1440,70 L1440,120 L0,120 Z"
          fill="var(--paper)"
        />
      </svg>
    </div>
  );
};

/**
 * Thin hand-drawn wavy horizontal divider line placed between atlas sections.
 */
export const HandDrawnDivider: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div
      aria-hidden="true"
      className={`mx-auto my-14 w-full max-w-5xl px-4 sm:my-20 sm:px-8 ${className}`}
    >
      <svg
        viewBox="0 0 1000 22"
        fill="none"
        preserveAspectRatio="none"
        className="h-5 w-full overflow-visible"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M 4 11 C 78 6, 154 16, 232 10.5 C 310 5, 392 15.5, 484 11"
          stroke="var(--divider-stroke)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M 516 11 C 602 6.5, 684 16, 768 10.5 C 852 5, 926 15, 996 10.5"
          stroke="var(--divider-stroke)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M 500 6.5 L 504.5 11 L 500 15.5 L 495.5 11 Z"
          stroke="var(--divider-stroke)"
          strokeWidth="1.05"
          fill="none"
        />
      </svg>
    </div>
  );
};

/**
 * Giant Cormorant Garamond 700 uppercase heading with an oversized faint letter behind it.
 */
export const SectionHeading: React.FC<{
  letter: string;
  title: string;
  subtitle?: string;
  id?: string;
  action?: React.ReactNode;
}> = ({ letter, title, subtitle, id, action }) => {
  return (
    <div className="relative pt-6 sm:pt-8">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[0.28em] -left-[0.06em] select-none font-display text-[clamp(6.5rem,15vw,11.5rem)] font-bold uppercase leading-none tracking-[-0.04em] text-[var(--ghost-letter)]"
      >
        {letter}
      </span>

      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0 max-w-3xl">
          <h2
            id={id}
            className="font-display text-[clamp(2.35rem,5.2vw,4.25rem)] font-bold uppercase leading-[0.94] tracking-tight text-[var(--heading)] text-balance"
          >
            {title}
          </h2>
          {subtitle && (
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--ink-muted)]">
              {subtitle}
            </p>
          )}
        </div>

        {action && <div className="relative z-10 shrink-0">{action}</div>}
      </div>
    </div>
  );
};

/**
 * Small diamond bullet marker used across atlas lists.
 */
export const DiamondBullet: React.FC<{
  colorClass?: string;
  className?: string;
}> = ({ colorClass = 'text-[var(--heading)]', className = '' }) => {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 8 8"
      aria-hidden="true"
      className={`mt-2 shrink-0 ${colorClass} ${className}`}
    >
      <path d="M4 0.5 L7.5 4 L4 7.5 L0.5 4 Z" fill="currentColor" />
    </svg>
  );
};

/**
 * Gentle fade-up section container that respects prefers-reduced-motion.
 */
export const AtlasFadeSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}> = ({ children, className = '', id, 'aria-label': ariaLabel, 'aria-labelledby': ariaLabelledBy }) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <section
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        className={className}
      >
        {children}
      </section>
    );
  }

  return (
    <motion.section
      id={id}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
};
