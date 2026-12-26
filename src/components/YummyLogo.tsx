import { useState } from 'react';
import { useStore } from '../context/StoreContext';

interface YummyLogoProps {
  size?: 'sm' | 'md' | 'lg';
  inverted?: boolean;
}

export function YummyLogo({ size = 'md', inverted = false }: YummyLogoProps) {
  const { settings } = useStore();
  const [imgError, setImgError] = useState(false);

  const iconSize = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-9 h-9';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 whitespace-nowrap">
      {settings.logoUrl && !imgError ? (
        <img
          src={settings.logoUrl}
          alt={settings.restaurantName}
          onError={() => setImgError(true)}
          className={`${iconSize} rounded-full object-cover border border-[#F4B41A]/60 bg-white`}
        />
      ) : (
        <svg
          viewBox="0 0 48 48"
          className={iconSize}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="22" fill="#3B2314" stroke="#F4B41A" strokeWidth="3" />
          <path
            d="M11 26C11 19 16.8 14 24 14C31.2 14 37 19 37 26H11Z"
            fill="#F4B41A"
          />
          <rect x="10" y="27.5" width="28" height="3.2" rx="1.6" fill="#C8231D" />
          <path
            d="M11.5 32.5H36.5C35.8 35.4 33.4 37 30.2 37H17.8C14.6 37 12.2 35.4 11.5 32.5Z"
            fill="#EA6A10"
          />
          <circle cx="19" cy="19.5" r="1.4" fill="#3B2314" />
          <circle cx="24.5" cy="17.8" r="1.4" fill="#3B2314" />
          <circle cx="29.5" cy="20" r="1.4" fill="#3B2314" />
        </svg>
      )}
      <span
        className={`font-display font-bold tracking-tight ${textSize} ${
          inverted ? 'text-white' : 'text-[#3B2314]'
        }`}
      >
        Yummy <span className={inverted ? 'text-[#F4B41A]' : 'text-[#C8231D]'}>Bites</span>
      </span>
    </span>
  );
}
