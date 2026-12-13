import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

/**
 * Editable real-text ATHLOTEX geometric wordmark rendered in Michroma
 * with wide architectural letter-spacing inspired by the official brand mark.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({ variant = 'light', className = '' }) => {
  const isDarkSurface = variant === 'dark';
  return (
    <span
      dir="ltr"
      className={`inline-flex items-baseline gap-0.5 select-none leading-none font-wordmark uppercase font-normal tracking-[0.16em] ${
        isDarkSurface ? 'text-[#F4F3EE]' : 'text-[#111310]'
      } ${className || 'text-[17px] sm:text-[19px]'}`}
    >
      <span>ATHLOTEX</span>
      <sup className="text-[8px] font-sans font-bold tracking-normal opacity-75 -top-1.5">®</sup>
    </span>
  );
};
