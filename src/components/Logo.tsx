import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

// Logo option 3: hub-and-friends icon beside the friendsHub wordmark
export const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false, className = '' }) => {
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
  };

  const textSizes = {
    sm: 'text-xl',
    md: 'text-2xl',
    lg: 'text-3xl md:text-4xl',
  };

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div className={`${iconSizes[size]} shrink-0`}>
        <svg viewBox="0 0 50 50" className="w-full h-full" aria-hidden="true">
          <rect x="0" y="0" width="50" height="50" rx="12" fill="#534AB7" />
          <g stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round">
            <line x1="25" y1="25" x2="25" y2="7" />
            <line x1="25" y1="25" x2="41" y2="34" />
            <line x1="25" y1="25" x2="9" y2="34" />
          </g>
          <circle cx="25" cy="7" r="4.5" fill="#CECBF6" />
          <circle cx="41" cy="34" r="4.5" fill="#CECBF6" />
          <circle cx="9" cy="34" r="4.5" fill="#CECBF6" />
          <circle cx="25" cy="25" r="6.5" fill="#FFFFFF" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className={`font-extrabold tracking-tight leading-none ${textSizes[size]}`}>
          <span className="text-slate-900">friends</span>
          <span className="text-[#534AB7]">Hub</span>
        </div>
        {showTagline && (
          <div className="text-[10px] sm:text-xs font-semibold text-slate-500 tracking-wider flex items-center gap-1.5 mt-0.5">
            <span>Connect</span>
            <span className="w-1 h-1 rounded-full bg-pink-500 inline-block"></span>
            <span>Learn</span>
            <span className="w-1 h-1 rounded-full bg-purple-500 inline-block"></span>
            <span>Grow</span>
          </div>
        )}
      </div>
    </div>
  );
};
