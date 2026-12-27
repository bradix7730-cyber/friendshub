import React, { useState, useEffect } from 'react';
import { Music, Play, Pause, Volume2, VolumeX, Heart, SkipForward } from 'lucide-react';
import { lofiPlayer } from '../utils/audioSynth';
import { AudioTrack } from '../types';

interface BackgroundMusicPlayerProps {
  tracks: AudioTrack[];
}

export const BackgroundMusicPlayer: React.FC<BackgroundMusicPlayerProps> = ({ tracks }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(65);
  const [isLiked, setIsLiked] = useState(true);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isEnabled, setIsEnabled] = useState(true);

  const track = tracks[currentTrackIndex] ?? tracks[0];

  // The sidebar and the mobile bar both render this component and share one audio engine,
  // so mirror the engine's state rather than keeping a private copy that can drift.
  useEffect(() => lofiPlayer.subscribe(setIsPlaying), []);

  useEffect(() => {
    lofiPlayer.setVolume(isMuted ? 0 : volume / 100);
  }, [volume, isMuted]);

  const handleTogglePlay = () => {
    if (!isEnabled) return;
    lofiPlayer.toggle();
  };

  const handleNextTrack = () => {
    setCurrentTrackIndex((prev) => (prev + 1) % tracks.length);
  };

  const handleToggleMaster = () => {
    if (isEnabled && isPlaying) {
      lofiPlayer.pause();
    }
    setIsEnabled(!isEnabled);
  };

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 transition-all">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
            <Music className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900 tracking-tight">Background Music</h4>
            <p className="text-[10px] text-slate-500">Set the mood while you study or hang out.</p>
          </div>
        </div>

        {/* Master ON/OFF Switch */}
        <button
          onClick={handleToggleMaster}
          aria-label={isEnabled ? 'Turn background music off' : 'Turn background music on'}
          className={`w-10 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
            isEnabled ? 'bg-purple-600' : 'bg-slate-300'
          }`}
        >
          <div
            className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
              isEnabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      {/* Main Track Card */}
      <div className="mt-3 flex items-center gap-3">
        <div className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 border border-slate-200 shadow-2xs group">
          <img
            src={track.cover}
            alt={track.title}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              isPlaying ? 'scale-110' : 'scale-100'
            }`}
          />
          {isPlaying && (
            <div className="absolute inset-0 bg-purple-900/30 flex items-center justify-center">
              <span className="flex gap-0.5 items-end h-4">
                <span className="w-1 bg-white rounded-full animate-bounce h-2" />
                <span className="w-1 bg-white rounded-full animate-bounce h-3.5 delay-100" />
                <span className="w-1 bg-white rounded-full animate-bounce h-2.5 delay-200" />
              </span>
            </div>
          )}
        </div>

        {/* Track Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <h5 className="text-xs font-bold text-slate-900 truncate">{track.title}</h5>
              <p className="text-[11px] text-slate-500 truncate">{track.artist}</p>
            </div>

            <button
              onClick={() => setIsLiked(!isLiked)}
              aria-label={isLiked ? 'Unlike track' : 'Like track'}
              className="text-slate-400 hover:text-red-500 p-1 rounded-full transition-colors cursor-pointer"
            >
              <Heart className={`w-4 h-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
          </div>

          {/* Controls row */}
          <div className="flex items-center justify-between mt-2 pt-1">
            <div className="flex items-center gap-2">
              <button
                onClick={handleNextTrack}
                title="Next track"
                className="text-slate-400 hover:text-slate-700 transition-colors p-1"
              >
                <SkipForward className="w-3.5 h-3.5" />
              </button>

              {/* Volume Slider */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setIsMuted(!isMuted)}
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                  className="text-slate-400 hover:text-slate-700"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-slate-400" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    setVolume(Number(e.target.value));
                    if (isMuted) setIsMuted(false);
                  }}
                  className="w-14 h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
                />
              </div>
            </div>

            {/* Play/Pause Button */}
            <button
              onClick={handleTogglePlay}
              disabled={!isEnabled}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className="w-8 h-8 rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-xs hover:shadow transition-all active:scale-95 cursor-pointer"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-white" />
              ) : (
                <Play className="w-4 h-4 fill-white ml-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
