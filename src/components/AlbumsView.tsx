import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Image as ImageIcon, Trash2, Plus, Lock, Users, UsersRound, Globe2 } from 'lucide-react';
import { UserProfile } from '../types';
import { api, errorMessage, photoUrl } from '../utils/api';
import { compressImage } from '../utils/image';

type Visibility = 'private' | 'friends' | 'group' | 'people';

interface Album {
  id: string;
  title: string;
  visibility: Visibility;
  groupId: string | null;
  sharedWith: string[];
  owner: { id: string; name: string; avatar: string } | null;
  mine: boolean;
  photoCount: number;
}

interface Photo {
  id: string;
  caption: string;
  createdAt: string;
}

interface Group {
  id: string;
  name: string;
  joined: boolean;
}

interface Friend {
  id: string;
  name: string;
  avatar: string;
}

const VISIBILITY_LABEL: Record<Visibility, string> = {
  private: 'Only me',
  friends: 'All my friends',
  group: 'A group',
  people: 'Selected friends',
};

const visibilityIcon = (v: Visibility) =>
  v === 'private' ? <Lock className="w-3 h-3" /> : v === 'friends' ? <Users className="w-3 h-3" /> : v === 'group' ? <UsersRound className="w-3 h-3" /> : <Globe2 className="w-3 h-3" />;

// Sharing choice: who can see the album
const ShareFields: React.FC<{
  visibility: Visibility;
  groupId: string;
  sharedWith: string[];
  groups: Group[];
  friends: Friend[];
  onChange: (next: { visibility: Visibility; groupId: string; sharedWith: string[] }) => void;
}> = ({ visibility, groupId, sharedWith, groups, friends, onChange }) => {
  const joined = groups.filter((g) => g.joined);
  return (
    <div className="space-y-2">
      <select
        value={visibility}
        onChange={(e) => onChange({ visibility: e.target.value as Visibility, groupId, sharedWith })}
        className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none"
      >
        {(Object.keys(VISIBILITY_LABEL) as Visibility[]).map((v) => (
          <option key={v} value={v}>{VISIBILITY_LABEL[v]}</option>
        ))}
      </select>

      {visibility === 'group' && (
        <select
          value={groupId}
          onChange={(e) => onChange({ visibility, groupId: e.target.value, sharedWith })}
          className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none"
        >
          <option value="">Choose a group</option>
          {joined.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      )}

      {visibility === 'people' && (
        <div className="max-h-40 overflow-y-auto rounded-xl border border-slate-200 divide-y divide-slate-100">
          {friends.length === 0 && <p className="text-[11px] text-slate-500 p-3">Add friends first to share with them.</p>}
          {friends.map((f) => {
            const checked = sharedWith.includes(f.id);
            return (
              <label key={f.id} className="flex items-center gap-2 px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() =>
                    onChange({
                      visibility,
                      groupId,
                      sharedWith: checked ? sharedWith.filter((id) => id !== f.id) : [...sharedWith, f.id],
                    })
                  }
                />
                <img src={f.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                <span className="text-xs text-slate-800">{f.name}</span>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
};

const AlbumDetail: React.FC<{ albumId: string; user: UserProfile; onBack: () => void }> = ({ albumId, onBack }) => {
  const [album, setAlbum] = useState<Album | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [editing, setEditing] = useState(false);
  const [share, setShare] = useState({ visibility: 'private' as Visibility, groupId: '', sharedWith: [] as string[] });
  const [viewing, setViewing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const load = () =>
    api<{ album: Album; photos: Photo[] }>('GET', `/api/albums/${albumId}`)
      .then((d) => {
        setAlbum(d.album);
        setPhotos(d.photos);
        setShare({ visibility: d.album.visibility, groupId: d.album.groupId ?? '', sharedWith: d.album.sharedWith });
      })
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    load();
    api<{ groups: Group[] }>('GET', '/api/groups').then((d) => setGroups(d.groups)).catch(() => undefined);
    api<{ friends: Friend[] }>('GET', '/api/friends').then((d) => setFriends(d.friends)).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [albumId]);

  const addPhoto = async (file: File | undefined) => {
    if (!file || !album) return;
    setBusy(true);
    setError(null);
    try {
      const image = await compressImage(file, 1280, 0.8);
      await api('POST', `/api/albums/${album.id}/photos`, { image });
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const saveShare = async () => {
    if (!album) return;
    setError(null);
    try {
      await api('POST', '/api/albums/update', {
        albumId: album.id,
        visibility: share.visibility,
        groupId: share.groupId,
        sharedWith: share.sharedWith,
      });
      setEditing(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const removePhoto = async (id: string) => {
    try {
      await api('POST', '/api/photos/delete', { photoId: id });
      setViewing(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const removeAlbum = async () => {
    if (!album) return;
    try {
      await api('POST', '/api/albums/delete', { albumId: album.id });
      onBack();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!album) {
    return (
      <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-xs font-semibold text-purple-600 cursor-pointer"><ArrowLeft className="w-3.5 h-3.5" /> Back</button>
        {error ? <p className="text-xs text-rose-600 mt-3">{error}</p> : <p className="text-xs text-slate-500 mt-3">Loading album…</p>}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      <button type="button" onClick={onBack} className="flex items-center gap-1 text-xs font-semibold text-purple-600 cursor-pointer mb-3">
        <ArrowLeft className="w-3.5 h-3.5" /> All albums
      </button>
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-slate-900 truncate">{album.title}</h2>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            {visibilityIcon(album.visibility)} {VISIBILITY_LABEL[album.visibility]} • {album.owner?.name}
          </p>
        </div>
        {album.mine && (
          <div className="flex items-center gap-2 shrink-0">
            <button type="button" onClick={() => setEditing((v) => !v)} className="text-[11px] font-semibold text-purple-600 cursor-pointer">
              {editing ? 'Close' : 'Sharing'}
            </button>
            <button type="button" onClick={removeAlbum} aria-label="Delete album" className="text-rose-600 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
          </div>
        )}
      </div>

      {editing && album.mine && (
        <div className="mt-3 p-3 rounded-2xl border border-purple-200 bg-purple-50/40 space-y-2">
          <ShareFields
            visibility={share.visibility}
            groupId={share.groupId}
            sharedWith={share.sharedWith}
            groups={groups}
            friends={friends}
            onChange={setShare}
          />
          <button type="button" onClick={saveShare} className="w-full py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer">
            Save sharing
          </button>
        </div>
      )}

      {album.mine && (
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={() => cameraRef.current?.click()} disabled={busy} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer">
            <Camera className="w-3.5 h-3.5" /> Take photo
          </button>
          <button type="button" onClick={() => galleryRef.current?.click()} disabled={busy} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Add photos
          </button>
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = ''; }} />
          <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { addPhoto(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
      )}

      {error && <p className="text-xs text-rose-600 mt-3">{error}</p>}
      {busy && <p className="text-xs text-slate-500 mt-3">Uploading photo…</p>}

      {photos.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-10">
          <ImageIcon className="w-6 h-6 mx-auto mb-2 text-slate-400" />
          No photos yet.{album.mine ? ' Add some from your phone or camera.' : ''}
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2 mt-4">
          {photos.map((p) => (
            <button key={p.id} type="button" onClick={() => setViewing(p.id)} className="aspect-square rounded-xl overflow-hidden bg-slate-100 cursor-pointer">
              <img src={photoUrl(p.id)} alt={p.caption || 'Album photo'} className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {viewing && (
        <div className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4" onClick={() => setViewing(null)}>
          <img src={photoUrl(viewing)} alt="Album photo" className="max-h-[80vh] max-w-full object-contain rounded-xl" onClick={(e) => e.stopPropagation()} />
          <div className="flex gap-4 mt-4" onClick={(e) => e.stopPropagation()}>
            {album.mine && (
              <button type="button" onClick={() => removePhoto(viewing)} className="flex items-center gap-1 text-xs font-semibold text-white bg-rose-600 px-4 py-2 rounded-xl cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Delete photo
              </button>
            )}
            <button type="button" onClick={() => setViewing(null)} className="text-xs font-semibold text-white bg-white/20 px-4 py-2 rounded-xl cursor-pointer">Close</button>
          </div>
        </div>
      )}
    </div>
  );
};

export const AlbumsView: React.FC<{ user: UserProfile }> = ({ user }) => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [share, setShare] = useState({ visibility: 'friends' as Visibility, groupId: '', sharedWith: [] as string[] });
  const [groups, setGroups] = useState<Group[]>([]);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = () =>
    api<{ albums: Album[] }>('GET', '/api/albums')
      .then((d) => setAlbums(d.albums))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    load();
    api<{ groups: Group[] }>('GET', '/api/groups').then((d) => setGroups(d.groups)).catch(() => undefined);
    api<{ friends: Friend[] }>('GET', '/api/friends').then((d) => setFriends(d.friends)).catch(() => undefined);
  }, []);

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const r = await api<{ album: Album }>('POST', '/api/albums', { title: title.trim(), ...share });
      setTitle('');
      setCreating(false);
      load();
      setOpenId(r.album.id);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (openId) return <AlbumDetail albumId={openId} user={user} onBack={() => { setOpenId(null); load(); }} />;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Albums</h2>
          <p className="text-xs text-slate-500 mt-0.5">Keep family, friends, and barkada photos together. Choose who can see each album.</p>
        </div>
        <button type="button" onClick={() => setCreating((v) => !v)} className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> {creating ? 'Cancel' : 'New album'}
        </button>
      </div>

      {creating && (
        <form onSubmit={create} className="mt-4 p-4 rounded-2xl border border-purple-200 bg-purple-50/40 space-y-3">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            minLength={2}
            maxLength={60}
            placeholder="Album name, e.g. Family 2026"
            className="w-full text-sm p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-500"
          />
          <ShareFields
            visibility={share.visibility}
            groupId={share.groupId}
            sharedWith={share.sharedWith}
            groups={groups}
            friends={friends}
            onChange={setShare}
          />
          <button type="submit" className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer">
            Create album
          </button>
        </form>
      )}

      {error && <p className="text-xs text-rose-600 mt-3">{error}</p>}

      {albums.length === 0 ? (
        <p className="text-xs text-slate-500 text-center py-10">No albums yet. Press New album to start one.</p>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3 mt-4">
          {albums.map((a) => (
            <button key={a.id} type="button" onClick={() => setOpenId(a.id)} className="text-left p-4 rounded-2xl border border-slate-200 hover:border-purple-200 cursor-pointer">
              <p className="text-sm font-bold text-slate-900 truncate">{a.title}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1">
                {visibilityIcon(a.visibility)} {VISIBILITY_LABEL[a.visibility]}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {a.photoCount} photo{a.photoCount === 1 ? '' : 's'} • {a.mine ? 'Created by you' : `By ${a.owner?.name ?? 'a friend'}`}
              </p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
