import React, { useState } from 'react';
import { Music, ChevronDown, ChevronUp } from 'lucide-react';
import { parseSongUrl } from '../utils/songEmbed';

interface GlobalSongPlayerProps {
  song?: string;
  userName: string;
}

// Mounted once for the whole app, so the song keeps playing while you switch screens.
// Collapsing only hides it with CSS. It is never removed, so the audio does not stop.
export const GlobalSongPlayer: React.FC<GlobalSongPlayerProps> = ({ song, userName }) => {
  const [collapsed, setCollapsed] = useState(false);
  const embed = song ? parseSongUrl(song) : null;
  if (!embed) return null;

  const height = embed.provider === 'youtube' ? 120 : embed.embedUrl.includes('/track/') ? 80 : 152;

  return (
    <div className="fixed bottom-24 left-3 right-3 md:bottom-3 md:left-auto md:right-4 md:w-96 z-40 rounded-2xl bg-white shadow-lg border border-slate-200 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-100">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
          <Music className="w-3.5 h-3.5 text-purple-600" />
          {`${userName}'s profile song`}
        </span>
        <button
          type="button"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Show player' : 'Hide player'}
          className="text-slate-500 p-1 cursor-pointer"
        >
          {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
      </div>
      <div className={collapsed ? 'hidden' : ''}>
        <iframe
          key={embed.embedUrl}
          src={embed.embedUrl}
          width="100%"
          height={height}
          title={`${userName} profile song`}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          style={{ border: 0 }}
        />
      </div>
    </div>
  );
};
