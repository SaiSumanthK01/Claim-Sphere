import React from 'react';

interface BrandLogoProps {
  inverse?: boolean;
  size?: 'small' | 'large';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ inverse = false, size = 'small' }) => (
  <div className="inline-flex items-center gap-2.5">
    <img
      src="/claimsphere.svg"
      alt=""
      aria-hidden="true"
      className={size === 'large' ? 'h-11 w-11' : 'h-9 w-9'}
    />
    <span className={`${size === 'large' ? 'text-2xl' : 'text-lg'} font-bold tracking-tight leading-none ${inverse ? 'text-white' : 'text-slate-900'}`}>
      ClaimSphere
    </span>
  </div>
);
