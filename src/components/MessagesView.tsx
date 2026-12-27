import React, { useEffect, useRef, useState } from 'react';
import { Send, Camera, Image as ImageIcon, X, Sparkles, Users, Plus, Search } from 'lucide-react';
import { UserProfile } from '../types';
import { api, errorMessage } from '../utils/api';
import { compressImage } from '../utils/image';
import { GROUP_CATEGORIES } from './GroupsView';
import type { ThreadRef } from './NotificationCenter';

type Thread = { kind: 'ai' } | ThreadRef;

interface Friend {
  id: string;
  name: string;
  handle: string;
  avatar: string;
}

interface Group {
  id: string;
  name: string;
  category: string;
  membersCount: number;
  joined: boolean;
}

interface ChatMessage {
  id: string;
  from: string;
  text: string;
  image?: string;
  createdAt: string;
  senderName?: string;
}

interface AiMessage {
  id: string;
  fromMe: boolean;
  text: string;
  image?: string;
  time: string;
}

interface Person {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  relation: string;
}

interface MessagesViewProps {
  currentUser: UserProfile;
  openThread?: ThreadRef | null;
  onOpened?: () => void;
}

const QUICK_PROMPTS = [
  'Explain this quiz question step by step. Do not just give the answer.',
  'Check my solution in this photo and tell me where I went wrong.',
  'Make 5 quiz questions from this photo of my notes.',
];

const POLL_MS = 3000;
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export const MessagesView: React.FC<MessagesViewProps> = ({ currentUser, openThread, onOpened }) => {
  const [thread, setThread] = useState<Thread>({ kind: 'ai' });
  const [friends, setFriends] = useState<Friend[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [aiMessages, setAiMessages] = useState<AiMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [found, setFound] = useState<Person[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupCategory, setGroupCategory] = useState(GROUP_CATEGORIES[0]);
  const endRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  // A chat opened from a notification
  useEffect(() => {
    if (openThread) {
      setThread(openThread);
      onOpened?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openThread]);

  const loadLists = () => {
    api<{ friends: Friend[] }>('GET', '/api/friends').then((d) => setFriends(d.friends)).catch((err) => setError(errorMessage(err)));
    api<{ groups: Group[] }>('GET', '/api/groups').then((d) => setGroups(d.groups)).catch(() => undefined);
  };

  useEffect(loadLists, []);

  // Live search for people, including people you are not friends with yet
  useEffect(() => {
    const q = search.trim();
    if (q.length < 2) {
      setFound([]);
      return;
    }
    const timer = window.setTimeout(() => {
      api<{ people: Person[] }>('GET', `/api/users?q=${encodeURIComponent(q)}`)
        .then((d) => setFound(d.people))
        .catch((err) => setError(errorMessage(err)));
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  // Load the open friend or group chat, and mark it as read
  useEffect(() => {
    if (thread.kind === 'ai') {
      setChat([]);
      return;
    }
    let cancelled = false;
    const path = thread.kind === 'group' ? `/api/groups/${thread.id}/messages` : `/api/messages/${thread.id}`;
    const load = () =>
      api<{ messages: ChatMessage[] }>('GET', path)
        .then((d) => {
          if (!cancelled) {
            setChat(d.messages);
            setError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) setError(errorMessage(err));
        });
    load();
    api('POST', '/api/notifications/read', thread.kind === 'group' ? { groupId: thread.id } : { userId: thread.id }).catch(() => undefined);
    const timer = window.setInterval(load, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [thread]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [chat.length, aiMessages.length]);

  const pickPhoto = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    try {
      setPhoto(await compressImage(file));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const askAi = async (text: string, image: string | null) => {
    const time = timeOf(new Date().toISOString());
    setAiMessages((prev) => [...prev, { id: `u-${Date.now()}`, fromMe: true, text, image: image ?? undefined, time }]);
    const reply = image
      ? (await api<{ answer: string }>('POST', '/api/ai/vision', { image, prompt: text || undefined })).answer
      : (await api<{ reply: string }>('POST', '/api/ai/chat', { message: text })).reply;
    setAiMessages((prev) => [...prev, { id: `a-${Date.now()}`, fromMe: false, text: reply, time: timeOf(new Date().toISOString()) }]);
  };

  const send = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = draft.trim();
    if (!text && !photo) return;
    setBusy(true);
    setError(null);
    const attached = photo;
    try {
      if (thread.kind === 'ai') {
        setDraft('');
        setPhoto(null);
        await askAi(text, attached);
      } else if (thread.kind === 'group') {
        const r = await api<{ message: ChatMessage }>('POST', `/api/groups/${thread.id}/messages`, { text, image: attached ?? undefined });
        setChat((prev) => [...prev, { ...r.message, senderName: currentUser.name }]);
        setDraft('');
        setPhoto(null);
      } else {
        const r = await api<{ message: ChatMessage }>('POST', '/api/messages', { to: thread.id, text, image: attached ?? undefined });
        setChat((prev) => [...prev, r.message]);
        setDraft('');
        setPhoto(null);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const r = await api<{ group: Group }>('POST', '/api/groups', { name: groupName.trim(), category: groupCategory, description: '' });
      setGroupName('');
      setShowCreate(false);
      setGroups((prev) => [...prev, r.group]);
      setThread({ kind: 'group', id: r.group.id, name: r.group.name });
      loadLists();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const joinOrLeave = async (g: Group) => {
    setError(null);
    try {
      await api('POST', g.joined ? '/api/groups/leave' : '/api/groups/join', { groupId: g.id });
      loadLists();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const threadName =
    thread.kind === 'ai' ? 'AI Study Assistant' : thread.name;
  const canWrite = thread.kind === 'ai' || thread.kind === 'group' || thread.kind === 'friend';
  const joinedGroups = groups.filter((g) => g.joined);
  const otherGroups = groups.filter((g) => !g.joined);
  const isActive = (t: Thread) => (t.kind === thread.kind && (t.kind === 'ai' || t.id === (thread as { id: string }).id));

  const chipClass = (active: boolean) =>
    `flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold whitespace-nowrap cursor-pointer ${
      active ? 'bg-purple-100 border-purple-200 text-purple-800' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
    }`;

  return (
    <div className="bg-white rounded-3xl p-5 shadow-xs border border-slate-200/80 mb-6">
      <div className="pb-3 border-b border-slate-100">
        <h2 className="text-lg font-extrabold text-slate-900">Messenger</h2>
        <p className="text-xs text-slate-500 mt-0.5">Chat with friends, join group chats, or ask the AI about a photo.</p>
      </div>

      <div className="relative mt-3">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Find someone to message"
          className="w-full text-xs pl-8 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
        />
      </div>
      {found.length > 0 && (
        <div className="mt-2 rounded-xl border border-slate-200 divide-y divide-slate-100 bg-white">
          {found.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                setThread({ kind: 'friend', id: p.id, name: p.name });
                setSearch('');
              }}
              className="w-full flex items-center justify-between gap-2 px-3 py-2 text-left cursor-pointer hover:bg-slate-50"
            >
              <span className="flex items-center gap-2 min-w-0">
                <img src={p.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                <span className="text-xs font-semibold text-slate-800 truncate">{p.name}</span>
              </span>
              <span className="text-[10px] text-slate-500 shrink-0">
                {p.relation === 'friends' ? 'Friend' : 'Send message request'}
              </span>
            </button>
          ))}
        </div>
      )}

      <div className="flex gap-2 overflow-x-auto py-3">
        <button type="button" onClick={() => setThread({ kind: 'ai' })} className={chipClass(thread.kind === 'ai')}>
          <span className="w-6 h-6 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 text-white flex items-center justify-center">
            <Sparkles className="w-3 h-3" />
          </span>
          <span>AI Study Assistant</span>
        </button>
        {friends.map((f) => (
          <button key={f.id} type="button" onClick={() => setThread({ kind: 'friend', id: f.id, name: f.name })} className={chipClass(isActive({ kind: 'friend', id: f.id, name: f.name }))}>
            <img src={f.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
            <span>{f.name}</span>
          </button>
        ))}
        {joinedGroups.map((g) => (
          <button key={g.id} type="button" onClick={() => setThread({ kind: 'group', id: g.id, name: g.name })} className={chipClass(isActive({ kind: 'group', id: g.id, name: g.name }))}>
            <span className="w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center"><Users className="w-3 h-3" /></span>
            <span>{g.name}</span>
          </button>
        ))}
      </div>

      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-bold text-slate-900 truncate">{threadName}</p>
        <button type="button" onClick={() => setShowCreate((v) => !v)} className="flex items-center gap-1 text-xs font-semibold text-purple-600 cursor-pointer">
          {showCreate ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showCreate ? 'Close' : 'Create group'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createGroup} className="mb-3 p-3 rounded-2xl border border-purple-200 bg-purple-50/40 space-y-2">
          <input
            type="text"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            required
            minLength={3}
            maxLength={60}
            placeholder="Group name, e.g. Weekend Study Squad"
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-500"
          />
          <div className="flex gap-2">
            <select
              value={groupCategory}
              onChange={(e) => setGroupCategory(e.target.value)}
              className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none"
            >
              {GROUP_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button type="submit" className="px-4 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer">
              Create
            </button>
          </div>
        </form>
      )}

      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/70 h-80 overflow-y-auto flex flex-col gap-2">
        {thread.kind === 'ai' && aiMessages.length === 0 && (
          <div className="my-auto space-y-2">
            <p className="text-xs text-slate-600 text-center">Attach a photo of your assignment or quiz, or pick a prompt:</p>
            {QUICK_PROMPTS.map((p) => (
              <button key={p} type="button" onClick={() => setDraft(p)} className="w-full text-left text-xs px-3 py-2 rounded-xl bg-white border border-purple-100 text-purple-800 hover:bg-purple-50 cursor-pointer">
                {p}
              </button>
            ))}
          </div>
        )}

        {thread.kind !== 'ai' && chat.length === 0 && (
          <p className="text-xs text-slate-500 text-center my-auto">
            {thread.kind === 'group' ? 'No messages in this group yet. Plan your activity here!' : `No messages yet with ${thread.name}. Say hi!`}
          </p>
        )}

        {thread.kind === 'ai' &&
          aiMessages.map((m) => (
            <Bubble key={m.id} mine={m.fromMe} text={m.text} image={m.image} time={m.time} />
          ))}

        {thread.kind !== 'ai' &&
          chat.map((m) => (
            <Bubble
              key={m.id}
              mine={m.from === currentUser.id}
              text={m.text}
              image={m.image}
              time={timeOf(m.createdAt)}
              who={thread.kind === 'group' && m.from !== currentUser.id ? m.senderName : undefined}
            />
          ))}

        {busy && thread.kind === 'ai' && <p className="text-xs text-slate-500">The AI is thinking…</p>}
        <div ref={endRef} />
      </div>

      {error && <p className="text-xs font-medium text-rose-600 mt-2">{error}</p>}

      {photo && (
        <div className="mt-3 relative inline-block">
          <img src={photo} alt="Photo to send" className="h-20 rounded-xl border border-slate-200" />
          <button type="button" onClick={() => setPhoto(null)} aria-label="Remove photo" className="absolute -top-2 -right-2 bg-slate-800 text-white rounded-full p-1 cursor-pointer">
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <form onSubmit={send} className="mt-3 flex items-center gap-2">
        <button type="button" onClick={() => cameraRef.current?.click()} aria-label="Take a photo" disabled={!canWrite} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer">
          <Camera className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => galleryRef.current?.click()} aria-label="Choose a photo" disabled={!canWrite} className="p-2.5 rounded-xl border border-slate-200 text-slate-600 disabled:opacity-40 cursor-pointer">
          <ImageIcon className="w-4 h-4" />
        </button>
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
        <input ref={galleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          maxLength={2000}
          disabled={!canWrite}
          placeholder={thread.kind === 'ai' ? 'Ask a question or describe the photo' : `Message ${thread.name}`}
          className="flex-1 text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500 disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={busy || !canWrite || (!draft.trim() && !photo)}
          aria-label="Send"
          className="p-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white disabled:opacity-40 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {otherGroups.length > 0 && (
        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-xs font-bold text-slate-900 mb-2">Groups you can join</p>
          <div className="space-y-2">
            {otherGroups.map((g) => (
              <div key={g.id} className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 truncate">{g.name}</p>
                  <p className="text-[10px] text-slate-500">{g.membersCount} members • {g.category}</p>
                </div>
                <button type="button" onClick={() => joinOrLeave(g)} className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-100 cursor-pointer">
                  Join
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const Bubble: React.FC<{ mine: boolean; text: string; image?: string; time: string; who?: string }> = ({ mine, text, image, time, who }) => (
  <div className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
    {who && <span className="text-[10px] text-slate-500 mb-0.5">{who}</span>}
    <div
      className={`max-w-[80%] px-3 py-2 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap break-words ${
        mine ? 'bg-purple-600 text-white rounded-tr-sm' : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm'
      }`}
    >
      {image && <img src={image} alt="Attached photo" className="rounded-lg mb-2 max-h-56 w-auto" />}
      {text}
    </div>
    <span className="text-[10px] text-slate-400 mt-0.5">{time}</span>
  </div>
);
