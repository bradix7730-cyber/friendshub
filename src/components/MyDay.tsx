import React, { useEffect, useRef, useState } from 'react';
import { Plus, X, Trash2, Camera, Image as ImageIcon } from 'lucide-react';
import { UserProfile } from '../types';
import { api, errorMessage } from '../utils/api';
import { compressImage } from '../utils/image';

interface StoryItem {
  id: string;
  image?: string;
  text?: string;
  createdAt: string;
  mine: boolean;
}

interface StoryGroup {
  user: { id: string; name: string; avatar: string };
  mine: boolean;
  items: StoryItem[];
}

interface MyDayProps {
  user: UserProfile;
}

const timeAgo = (iso: string) => {
  const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m ago`;
  return `${Math.round(mins / 60)}h ago`;
};

export const MyDay: React.FC<MyDayProps> = ({ user }) => {
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [viewing, setViewing] = useState<{ group: StoryGroup; index: number } | null>(null);
  const [creating, setCreating] = useState(false);
  const [text, setText] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const load = () =>
    api<{ stories: StoryGroup[] }>('GET', '/api/stories')
      .then((d) => setGroups(d.stories))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setPhoto(await compressImage(file, 1080, 0.8));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const publish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !photo) return;
    setBusy(true);
    setError(null);
    try {
      await api('POST', '/api/stories', { text: text.trim(), image: photo ?? undefined });
      setText('');
      setPhoto(null);
      setCreating(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      await api('POST', '/api/stories/delete', { storyId: id });
      setViewing(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const mineGroup = groups.find((g) => g.mine);
  const others = groups.filter((g) => !g.mine);

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-bold text-slate-900">My Day</h3>
        <span className="text-[10px] text-slate-500">Stories disappear after 24 hours</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-1">
        <button type="button" onClick={() => setCreating(true)} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
          <span className="relative w-16 h-16 rounded-full p-[2px] bg-slate-200">
            <img src={user.avatar} alt="" className="w-full h-full rounded-full object-cover border-2 border-white" />
            <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center border-2 border-white">
              <Plus className="w-3 h-3" />
            </span>
          </span>
          <span className="text-[11px] text-slate-700 font-medium w-16 truncate text-center">Create story</span>
        </button>

        {mineGroup && (
          <button type="button" onClick={() => setViewing({ group: mineGroup, index: 0 })} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
            <span className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-purple-600 to-pink-500">
              <img src={mineGroup.user.avatar} alt="" className="w-full h-full rounded-full object-cover border-2 border-white" />
            </span>
            <span className="text-[11px] text-slate-700 font-medium w-16 truncate text-center">Your story</span>
          </button>
        )}

        {others.map((g) => (
          <button key={g.user.id} type="button" onClick={() => setViewing({ group: g, index: 0 })} className="flex flex-col items-center gap-1 shrink-0 cursor-pointer">
            <span className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-purple-600 to-pink-500">
              <img src={g.user.avatar} alt="" className="w-full h-full rounded-full object-cover border-2 border-white" />
            </span>
            <span className="text-[11px] text-slate-700 font-medium w-16 truncate text-center">{g.user.name}</span>
          </button>
        ))}
      </div>

      {error && <p className="text-xs text-rose-600 mt-2">{error}</p>}

      {creating && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-3">
          <form onSubmit={publish} className="w-full max-w-sm bg-white rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold text-slate-900">Create story</p>
              <button type="button" onClick={() => setCreating(false)} aria-label="Close" className="text-slate-500 cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            {photo ? (
              <img src={photo} alt="Story preview" className="w-full max-h-72 object-contain rounded-2xl bg-slate-100" />
            ) : (
              <div className="w-full h-40 rounded-2xl bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white text-sm font-semibold px-4 text-center">
                {text || 'Add a photo or write something'}
              </div>
            )}

            <div className="flex gap-2">
              <button type="button" onClick={() => cameraRef.current?.click()} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <Camera className="w-3.5 h-3.5" /> Camera
              </button>
              <button type="button" onClick={() => galleryRef.current?.click()} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer">
                <ImageIcon className="w-3.5 h-3.5" /> Gallery
              </button>
            </div>
            <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />

            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxLength={200}
              placeholder="Say something about your day"
              className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
            />

            {error && <p className="text-xs text-rose-600">{error}</p>}

            <button type="submit" disabled={busy || (!text.trim() && !photo)} className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-40 cursor-pointer">
              {busy ? 'Posting…' : 'Share to My Day'}
            </button>
          </form>
        </div>
      )}

      {viewing && (() => {
        const item = viewing.group.items[viewing.index];
        const next = () => {
          if (viewing.index < viewing.group.items.length - 1) setViewing({ ...viewing, index: viewing.index + 1 });
          else setViewing(null);
        };
        return (
          <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
            <div className="relative w-full max-w-sm h-full sm:h-[85vh] sm:rounded-3xl overflow-hidden bg-slate-900 flex flex-col">
              <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img src={viewing.group.user.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-white" />
                  <div>
                    <p className="text-xs font-bold text-white">{viewing.group.mine ? 'Your story' : viewing.group.user.name}</p>
                    <p className="text-[10px] text-white/80">{timeAgo(item.createdAt)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {item.mine && (
                    <button type="button" onClick={() => remove(item.id)} aria-label="Delete story" className="text-white cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                  )}
                  <button type="button" onClick={() => setViewing(null)} aria-label="Close story" className="text-white cursor-pointer"><X className="w-5 h-5" /></button>
                </div>
              </div>

              <div className="flex-1 flex items-center justify-center" onClick={next}>
                {item.image ? (
                  <img src={item.image} alt="Story" className="max-h-full max-w-full object-contain" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-purple-600 to-indigo-700 flex items-center justify-center p-8">
                    <p className="text-white text-xl font-bold text-center">{item.text}</p>
                  </div>
                )}
              </div>

              {item.image && item.text && (
                <p className="absolute bottom-6 left-4 right-4 text-center text-sm text-white bg-black/50 rounded-xl p-2">{item.text}</p>
              )}
              <button type="button" onClick={next} className="absolute bottom-2 right-3 text-[11px] text-white/80 cursor-pointer">
                {viewing.index < viewing.group.items.length - 1 ? 'Next' : 'Close'}
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
