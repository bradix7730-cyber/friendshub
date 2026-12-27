import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Link2, BarChart2, Smile, Send, X, Plus, Camera } from 'lucide-react';
import { UserProfile, Post } from '../types';
import { compressImage } from '../utils/image';

type Tool = 'none' | 'photo' | 'link' | 'poll' | 'feeling';

interface PostCreatorProps {
  user: UserProfile;
  onAddPost: (post: Post) => void;
}

const feelings = [
  { label: 'Studying 📚', color: 'bg-purple-100 text-purple-700' },
  { label: 'Motivated 🔥', color: 'bg-orange-100 text-orange-700' },
  { label: 'Coffee Mode ☕', color: 'bg-amber-100 text-amber-700' },
  { label: 'Excited ✨', color: 'bg-pink-100 text-pink-700' },
  { label: 'Exam Grind 💻', color: 'bg-blue-100 text-blue-700' },
  { label: 'Chill & Focused 🎧', color: 'bg-emerald-100 text-emerald-700' },
];

export const PostCreator: React.FC<PostCreatorProps> = ({ user, onAddPost }) => {
  const [content, setContent] = useState('');
  const [activeTool, setActiveTool] = useState<Tool>('none');

  // Attachment state. Only the open tool's data is ever posted (see resetTool).
  const [imageUrl, setImageUrl] = useState('');
  const photoCameraRef = useRef<HTMLInputElement>(null);
  const photoGalleryRef = useRef<HTMLInputElement>(null);

  const pickPostPhoto = async (file: File | undefined) => {
    if (!file) return;
    try {
      setImageUrl(await compressImage(file, 1024, 0.8));
    } catch (err) {
      console.error('Could not use that photo:', err);
    }
  };
  const [linkUrl, setLinkUrl] = useState('');
  const [pollQuestion, setPollQuestion] = useState('');
  const [pollOptions, setPollOptions] = useState(['', '']);
  const [selectedFeeling, setSelectedFeeling] = useState<string | null>(null);

  const cleanOptions = pollOptions.map((o) => o.trim()).filter((o) => o.length > 0);
  const hasText = content.trim().length > 0;
  const pollStarted = pollQuestion.trim().length > 0 || cleanOptions.length > 0;
  const pollReady = pollQuestion.trim().length > 0 && cleanOptions.length >= 2;
  const pollIncomplete = activeTool === 'poll' && pollStarted && !pollReady;

  const canPost =
    !pollIncomplete &&
    (hasText ||
      (activeTool === 'photo' && imageUrl.trim().length > 0) ||
      (activeTool === 'link' && linkUrl.trim().length > 0) ||
      (activeTool === 'poll' && pollReady) ||
      (activeTool === 'feeling' && selectedFeeling !== null));

  // Clears a tool's data so a closed panel can't leak into the post.
  const resetTool = (tool: Tool) => {
    if (tool === 'photo') setImageUrl('');
    if (tool === 'link') setLinkUrl('');
    if (tool === 'poll') {
      setPollQuestion('');
      setPollOptions(['', '']);
    }
    if (tool === 'feeling') setSelectedFeeling(null);
  };

  // Opening a tool closes the previous one; clicking the open tool again closes it.
  const toggleTool = (tool: Tool) => {
    if (activeTool !== 'none') resetTool(activeTool);
    setActiveTool(activeTool === tool ? 'none' : tool);
  };

  const closeTool = () => {
    resetTool(activeTool);
    setActiveTool('none');
  };

  const handleAddPollOption = () => {
    if (pollOptions.length < 4) setPollOptions([...pollOptions, '']);
  };

  const handlePollOptionChange = (index: number, val: string) => {
    const updated = [...pollOptions];
    updated[index] = val;
    setPollOptions(updated);
  };

  const buildContent = () => {
    const text = content.trim();
    const head = selectedFeeling ? `Feeling ${selectedFeeling}` : '';
    let body = head && text ? `${head} — ${text}` : head || text;
    const link = activeTool === 'link' ? linkUrl.trim() : '';
    if (link) body = body ? `${body}\n🔗 ${link}` : `🔗 ${link}`;
    return body;
  };

  const handleSubmit = () => {
    if (!canPost) return;

    const pollData =
      activeTool === 'poll' && pollReady
        ? {
            question: pollQuestion.trim(),
            options: cleanOptions.map((text, i) => ({ id: i + 1, text, votes: 0 })),
            totalVotes: 0,
          }
        : undefined;

    const newPost: Post = {
      id: `post-${Date.now()}`,
      author: {
        id: user.id,
        name: user.name,
        handle: user.handle,
        avatar: user.avatar,
        role: user.major,
      },
      timeAgo: 'Just now',
      content: buildContent(),
      tags: ['#friendsHub', '#StudentLife'],
      image: activeTool === 'photo' && imageUrl.trim() ? imageUrl.trim() : undefined,
      likes: 0,
      commentsCount: 0,
      userLiked: false,
      sharesCount: 0,
      poll: pollData,
      comments: [],
    };

    onAddPost(newPost);
    setContent('');
    setImageUrl('');
    setLinkUrl('');
    setPollQuestion('');
    setPollOptions(['', '']);
    setSelectedFeeling(null);
    setActiveTool('none');
  };

  const toolButton = (tool: Exclude<Tool, 'none'>, label: string, Icon: typeof ImageIcon, colors: { on: string; hover: string; icon: string }) => (
    <button
      type="button"
      onClick={() => toggleTool(tool)}
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
        activeTool === tool ? colors.on : `text-slate-600 ${colors.hover}`
      }`}
    >
      <Icon className={`w-4 h-4 ${colors.icon}`} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4 transition-all">
      <div className="flex gap-3">
        <img
          src={user.avatar}
          alt={user.name}
          className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-100 shrink-0"
        />

        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={2}
            className="w-full bg-slate-50 hover:bg-slate-50/80 focus:bg-white text-sm text-slate-800 placeholder:text-slate-400 p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all resize-none"
          />

          {/* Photo sub-form */}
          {activeTool === 'photo' && (
            <div className="mt-2 p-3 bg-purple-50/50 rounded-xl border border-purple-100 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-purple-900">Add a photo</span>
                <button type="button" onClick={closeTool} aria-label="Close" className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {imageUrl ? (
                <img src={imageUrl} alt="Post photo" className="max-h-48 rounded-xl object-contain" />
              ) : (
                <p className="text-[11px] text-slate-500">Take a photo or choose one from your gallery.</p>
              )}
              <div className="flex gap-2">
                <button type="button" onClick={() => photoCameraRef.current?.click()} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer">
                  <Camera className="w-3.5 h-3.5" /> Camera
                </button>
                <button type="button" onClick={() => photoGalleryRef.current?.click()} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 cursor-pointer">
                  <ImageIcon className="w-3.5 h-3.5" /> Gallery
                </button>
              </div>
              <input ref={photoCameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => { pickPostPhoto(e.target.files?.[0]); e.target.value = ''; }} />
              <input ref={photoGalleryRef} type="file" accept="image/*" className="hidden" onChange={(e) => { pickPostPhoto(e.target.files?.[0]); e.target.value = ''; }} />
            </div>
          )}

          {/* Link sub-form */}
          {activeTool === 'link' && (
            <div className="mt-2 p-3 bg-blue-50/50 rounded-xl border border-blue-100 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-900">Attach Resource Link</span>
                <button type="button" onClick={closeTool} aria-label="Close" className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="url"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://github.com or university study link"
                className="text-xs p-2 bg-white rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500"
              />
            </div>
          )}

          {/* Poll sub-form */}
          {activeTool === 'poll' && (
            <div className="mt-2 p-3 bg-amber-50/50 rounded-xl border border-amber-100 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-900">Create a Student Poll</span>
                <button type="button" onClick={closeTool} aria-label="Close" className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <input
                type="text"
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                placeholder="Poll question, e.g., Best library floor for quiet study?"
                className="text-xs p-2 bg-white rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500"
              />
              <div className="space-y-1.5 mt-1">
                {pollOptions.map((opt, i) => (
                  <input
                    key={i}
                    type="text"
                    value={opt}
                    onChange={(e) => handlePollOptionChange(i, e.target.value)}
                    placeholder={`Option ${i + 1}`}
                    className="w-full text-xs p-1.5 bg-white rounded-lg border border-slate-200 focus:outline-none focus:border-amber-500"
                  />
                ))}
              </div>
              {pollOptions.length < 4 && (
                <button
                  type="button"
                  onClick={handleAddPollOption}
                  className="text-[11px] font-semibold text-amber-700 flex items-center gap-1 hover:underline"
                >
                  <Plus className="w-3 h-3" /> Add another option
                </button>
              )}
              {pollIncomplete && (
                <p className="text-[11px] text-amber-800">Add a question and at least 2 options to attach this poll.</p>
              )}
            </div>
          )}

          {/* Feeling sub-form */}
          {activeTool === 'feeling' && (
            <div className="mt-2 p-3 bg-pink-50/50 rounded-xl border border-pink-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-pink-900">How are you feeling right now?</span>
                <button type="button" onClick={closeTool} aria-label="Close" className="text-slate-400 hover:text-slate-600">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {feelings.map((f) => (
                  <button
                    key={f.label}
                    type="button"
                    onClick={() => setSelectedFeeling(selectedFeeling === f.label ? null : f.label)}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all cursor-pointer ${
                      selectedFeeling === f.label
                        ? `${f.color} font-bold ring-2 ring-pink-400 border-transparent`
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-2 border-t border-slate-100">
            <div className="flex items-center gap-1 sm:gap-2">
              {toolButton('photo', 'Photo', ImageIcon, { on: 'bg-emerald-100 text-emerald-800', hover: 'hover:bg-emerald-50 hover:text-emerald-700', icon: 'text-emerald-500' })}
              {toolButton('link', 'Link', Link2, { on: 'bg-blue-100 text-blue-800', hover: 'hover:bg-blue-50 hover:text-blue-700', icon: 'text-blue-500' })}
              {toolButton('poll', 'Poll', BarChart2, { on: 'bg-amber-100 text-amber-800', hover: 'hover:bg-amber-50 hover:text-amber-700', icon: 'text-amber-500' })}
              {toolButton('feeling', 'Feeling', Smile, { on: 'bg-pink-100 text-pink-800', hover: 'hover:bg-pink-50 hover:text-pink-700', icon: 'text-pink-500' })}
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={!canPost}
              className="flex items-center gap-1.5 px-4 py-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
            >
              <span>Post</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
