import React from 'react';

export function AtlasLogoMark({ className = 'w-6 h-6' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Central square frame with 4 diagonal corner prongs matching Atlas brand mark */}
      <rect
        x="7"
        y="7"
        width="14"
        height="14"
        rx="2"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M3.5 3.5L8 8M24.5 3.5L20 8M3.5 24.5L8 20M24.5 24.5L20 20"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function OrbitPlanetIcon({ className = 'w-11 h-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="11" fill="currentColor" />
      <ellipse
        cx="24"
        cy="24"
        rx="20"
        ry="6.5"
        transform="rotate(-24 24 24)"
        stroke="currentColor"
        strokeWidth="3.2"
      />
    </svg>
  );
}

export function StackedLayersIcon({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M22 6L38 15L22 24L6 15L22 6Z"
        fill="currentColor"
      />
      <path
        d="M7 22.5L22 31L37 22.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7 29.5L22 38L37 29.5"
        stroke="currentColor"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function RocketIcon({ className = 'w-10 h-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <path
        d="M35.5 8.5C27.5 8.5 20.8 12.2 16.5 18.2L10.5 19.5L7.5 24.5L13.5 26.5L17.5 30.5L19.5 36.5L24.5 33.5L25.8 27.5C31.8 23.2 35.5 16.5 35.5 8.5Z"
        fill="currentColor"
      />
      <circle cx="25.5" cy="18.5" r="2.75" fill="#111114" />
      <path
        d="M11 33L7 37M14.5 35.5L11.5 38.5M8.5 29.5L5.5 32.5"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TargetIcon({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <circle cx="19" cy="21" r="12" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="19" cy="21" r="6.5" stroke="currentColor" strokeWidth="2.4" />
      <circle cx="19" cy="21" r="2.2" fill="currentColor" />
      <path
        d="M21 19L33 7M33 7H27.5M33 7V12.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function SocialIcon({
  type,
  className = 'w-4 h-4',
}: {
  type: 'x' | 'instagram' | 'linkedin' | 'dribbble';
  className?: string;
}) {
  if (type === 'x') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (type === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (type === 'linkedin') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <path d="M8 11v5M8 8v.01M12 16v-5M12 13a2 2 0 0 1 4 0v3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 3.6c3.4 4.3 5.5 9.2 6.8 16.5M3.2 10.8c5.5.2 10.6-.8 15.8-4.5M5.3 18.2c3.8-4.6 8.5-6.6 15.4-6" />
    </svg>
  );
}

/**
 * Monochrome partner logos matching Sets A & B observed in Atlas Design reference video (00:00–00:04).
 */
export function ClientLogoSvg({ logoKey }: { logoKey: string }) {
  switch (logoKey) {
    case 'leafe':
      return (
        <div className="flex items-center gap-2.5 text-white/90 select-none">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="currentColor" aria-hidden="true">
            <path d="M4 19C4 10 11 5 23 5c0 12-5 19-14 19-2.2 0-3.8-.8-5-2.1 4.2-2.2 8.2-5.4 11.4-9.8-4 2.1-7.8 4.4-11.4 6.9z" />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight">Leafe</span>
        </div>
      );
    case 'layu':
      return (
        <div className="flex items-center text-white/90 select-none">
          <svg viewBox="0 0 96 28" className="h-6 w-auto" fill="currentColor" aria-hidden="true">
            <path d="M4 4h5v16h12v4H4V4zm22 0h5v12l11-12h6.5L36.5 16.5 49 24h-7.5l-10.5-6.5V24h-5V4zm28 0h16v4H59v4h10v4H59v4h12v4H54V4zm22 0h5v12.5c0 2.5 1.5 3.8 4 3.8s4-1.3 4-3.8V4h5v12.8c0 5-3.6 7.7-9 7.7s-9-2.7-9-7.7V4z" />
          </svg>
        </div>
      );
    case 'foundation-circle':
      return (
        <div className="flex items-center gap-2.5 text-white/90 select-none">
          <svg viewBox="0 0 28 28" className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <circle cx="14" cy="14" r="10.5" />
            <circle cx="14" cy="14" r="4.5" />
            <path d="M14 3.5v6M24.5 14h-6" />
          </svg>
          <div className="leading-tight text-left">
            <div className="font-display text-xs font-bold tracking-tight">Logoipsum</div>
            <div className="text-[10px] text-white/65 tracking-wide">Foundation</div>
          </div>
        </div>
      );
    case 'foundation-stack':
      return (
        <div className="leading-[0.95] text-white/90 select-none text-left">
          <div className="font-display text-sm font-extrabold tracking-[0.06em]">LOGOIPSUM</div>
          <div className="font-display text-[11px] font-medium tracking-[0.18em] text-white/75">
            FOUNDATION
          </div>
        </div>
      );
    case 'logo-bang':
      return (
        <div className="leading-[0.88] text-white/90 select-none text-center -rotate-3">
          <div className="font-display text-base font-black tracking-tight">LOGO!</div>
          <div className="font-display text-sm font-extrabold tracking-tight">IPSUM</div>
        </div>
      );
    case 'hues':
      return (
        <div className="flex items-center gap-2 text-white/90 select-none">
          <svg viewBox="0 0 28 28" className="w-6 h-6" fill="currentColor" aria-hidden="true">
            <path d="M7 6a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0V6zM4 17a4 4 0 0 1 8 0v4a4 4 0 0 1-8 0v-4zM16 14a4 4 0 0 1 8 0v5a4 4 0 0 1-8 0v-5z" />
          </svg>
          <span className="font-display text-xl font-medium tracking-tight">hues</span>
        </div>
      );
    case 'script-ipsum':
      return (
        <div className="text-white/90 select-none italic font-display text-lg font-semibold tracking-tight -skew-x-12">
          <span className="border-b-2 border-white/70 pb-0.5">Logoipsum</span>
        </div>
      );
    default:
      return (
        <div className="text-white/90 select-none font-display text-lg font-extrabold italic tracking-tight">
          Logoipsum<span className="text-[10px] align-top ml-0.5">®</span>
        </div>
      );
  }
}
