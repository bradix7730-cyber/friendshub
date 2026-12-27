import React from 'react';
import { Sparkles } from 'lucide-react';

interface GreetingBannerProps {
  userName: string;
}

export const GreetingBanner: React.FC<GreetingBannerProps> = ({ userName }) => {
  const firstName = userName.split(' ')[0] || 'Alexandra';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-sm border border-indigo-900/20 mb-4 select-none group">
      {/* Twilight / Sunset Landscape Backdrop */}
      <div 
        className="h-32 sm:h-36 md:h-40 w-full bg-cover bg-center relative flex items-center px-6 sm:px-8"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(26, 16, 60, 0.88), rgba(67, 24, 107, 0.75), rgba(184, 51, 106, 0.45)), url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1400&auto=format&fit=crop&q=80')`,
        }}
      >
        {/* Soft glowing stars and aesthetic overlay */}
        <div className="absolute inset-0 bg-radial from-transparent via-purple-950/20 to-indigo-950/60 pointer-events-none" />

        {/* Content */}
        <div className="relative z-10 max-w-lg">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-md text-pink-200 text-[11px] font-semibold mb-1.5 border border-white/20">
            <Sparkles className="w-3 h-3 text-pink-300 animate-pulse" />
            <span>Daily Inspiration</span>
          </div>

          <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight drop-shadow-xs">
            {greeting}, {firstName}!
          </h2>

          <p className="text-xs sm:text-sm text-purple-100/90 mt-1 font-medium drop-shadow-xs flex items-center gap-2">
            <span>Keep going! Your future is bright.</span>
            <span className="hidden sm:inline-block w-1.5 h-1.5 rounded-full bg-pink-400" />
            <span className="hidden sm:inline text-purple-200/80 font-normal">Semester Goal: 3.8 GPA</span>
          </p>
        </div>

        {/* Decorative twilight skyline element on right */}
        <div className="absolute right-4 sm:right-8 bottom-3 flex items-center gap-2">
          <div className="hidden lg:flex flex-col items-end text-right text-white/80">
            <span className="text-[10px] uppercase font-bold tracking-wider text-pink-300">Today's Focus</span>
            <span className="text-xs font-semibold">Web Development & AI Lab</span>
          </div>
        </div>
      </div>
    </div>
  );
};
