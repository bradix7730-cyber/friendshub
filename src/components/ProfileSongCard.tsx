import React from 'react';
import { Music } from 'lucide-react';
import { parseSongUrl } from '../utils/songEmbed';

interface ProfileSongCardProps {
  song?: string;
  userName: string;
  onOpenProfile: () => void;
}

// Shows the song status. The player itself is GlobalSongPlayer, so the song is never played twice.
export const ProfileSongCard: React.FC<ProfileSongCardProps> = ({ song, userName, onOpenProfile }) => {
  const embed = song ? parseSongUrl(song) : null;

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80" aria-label={`${userName} profile song`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <Music className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 tracking-tight">Profile song</h4>
            <p className="text-[10px] text-slate-500">{embed ? 'Playing at the bottom of the screen' : 'No song yet'}</p>
          </div>
        </div>
        <button type="button" onClick={onOpenProfile} className="text-[11px] font-semibold text-purple-600 hover:underline cursor-pointer">
          {embed ? 'Change' : 'Add'}
        </button>
      </div>
    </div>
  );
};
