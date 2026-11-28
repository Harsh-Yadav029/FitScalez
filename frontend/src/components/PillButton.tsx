import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface PillButtonProps {
  label: string;
  variant?: 'orange' | 'white';
  onClick?: () => void;
  fullWidth?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
}

/**
 * Signature Atlas Studio joined split-circle arrow + capsule CTA button.
 */
export function PillButton({
  label,
  variant = 'orange',
  onClick,
  fullWidth = false,
  size = 'md',
  className = '',
  type = 'button',
  disabled = false,
  ariaLabel,
}: PillButtonProps) {
  const isOrange = variant === 'orange';

  const colorClasses = isOrange
    ? 'bg-[#FF3D00] text-white group-hover:bg-[#FF521B]'
    : 'bg-white text-[#0A0A0D] group-hover:bg-[#F2F2F5]';

  const circleSize =
    size === 'sm'
      ? 'w-9 h-9'
      : size === 'lg'
        ? 'w-12 h-12'
        : 'w-10 h-10';

  const pillHeight =
    size === 'sm'
      ? 'h-9 px-5 text-xs'
      : size === 'lg'
        ? 'h-12 px-8 text-[15px]'
        : 'h-10 px-6 text-sm';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel || label}
      className={`group inline-flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3D00] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0D] rounded-full transition-transform duration-200 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
    >
      <span
        className={`${circleSize} ${colorClasses} rounded-full inline-flex items-center justify-center shrink-0 transition-all duration-300 ease-out overflow-hidden relative`}
        aria-hidden="true"
      >
        <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-out group-hover:translate-x-8 group-hover:-translate-y-8" />
        <ArrowUpRight className="w-4 h-4 absolute -translate-x-8 translate-y-8 transition-transform duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0" />
      </span>
      <span
        className={`${pillHeight} ${colorClasses} rounded-full inline-flex items-center justify-center font-medium tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 overflow-hidden ${
          fullWidth ? 'flex-1' : ''
        }`}
      >
        <span className="relative inline-flex flex-col h-[1.25em] overflow-hidden leading-[1.25]">
          <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
            {label}
          </span>
          <span
            aria-hidden="true"
            className="block absolute inset-0 translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
          >
            {label}
          </span>
        </span>
      </span>
    </button>
  );
}
