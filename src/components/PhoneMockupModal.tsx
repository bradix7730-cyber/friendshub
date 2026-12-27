import React, { useEffect, useState } from 'react';
import { 
  X, 
  Search, 
  Menu, 
  Home, 
  Sparkles, 
  MessageSquare, 
  User, 
  Volume2, 
  SkipForward, 
  Edit3, 
  Wifi,
  BatteryCharging
} from 'lucide-react';
import { UserProfile } from '../types';
import { Logo } from './Logo';

interface PhoneMockupModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onUpdateBio?: (newBio: string) => void;
  onOpenAIAssistant: () => void;
}

export const PhoneMockupModal: React.FC<PhoneMockupModalProps> = ({
  isOpen,
  onClose,
  user,
  onUpdateBio,
  onOpenAIAssistant,
}) => {
  const [activeTab, setActiveTab] = useState<'home' | 'ai' | 'search' | 'messages' | 'profile'>('profile');
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bioInput, setBioInput] = useState(user.bio);

  // Bio can change elsewhere (Profile page), so refresh the copy shown here
  useEffect(() => {
    if (!isEditingBio) setBioInput(user.bio);
  }, [user.bio, isEditingBio]);

  if (!isOpen) return null;

  const handleSaveBio = () => {
    setIsEditingBio(false);
    onUpdateBio?.(bioInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="relative flex flex-col items-center">
        
        {/* Floating Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-11 right-0 sm:right-0 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-colors cursor-pointer"
          title="Close Mobile Preview"
        >
          <X className="w-5 h-5" />
        </button>

        {/* iPhone / Mobile Device Bezel Frame */}
        <div className="w-[340px] sm:w-[360px] h-[700px] bg-slate-950 rounded-[48px] p-3 shadow-2xl ring-12 ring-slate-900/80 ring-offset-4 ring-offset-slate-800 flex flex-col relative select-none">
          
          {/* Top Speaker / Dynamic Island */}
          <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-30 flex items-center justify-between px-3">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700" />
            <span className="w-2 h-2 rounded-full bg-slate-900" />
          </div>

          {/* Screen Container */}
          <div className="w-full h-full bg-slate-50 rounded-[38px] overflow-hidden flex flex-col relative shadow-inner">
            
            {/* Status Bar matching screenshot (9:41, wifi, battery) */}
            <div className="pt-2 px-6 pb-1 flex items-center justify-between text-xs font-semibold text-slate-800 z-20">
              <span>9:41</span>
              <div className="flex items-center gap-1.5 text-slate-700">
                <Wifi className="w-3.5 h-3.5" />
                <BatteryCharging className="w-4 h-4 text-emerald-600" />
              </div>
            </div>

            {/* Mobile Header matching screenshot */}
            <div className="px-4 py-2 flex items-center justify-between bg-white/95 border-b border-slate-100 z-10">
              <div className="flex items-center gap-1.5">
                <Logo size="sm" showTagline={false} />
              </div>
              <div className="flex items-center gap-3 text-slate-700">
                <Search className="w-4 h-4 cursor-pointer" />
                <Menu className="w-4 h-4 cursor-pointer" />
              </div>
            </div>

            {/* Scrollable Screen Content */}
            <div className="flex-1 overflow-y-auto">
              
              {activeTab === 'profile' && (
                <div>
                  {/* Sunset Twilight Banner Header matching screenshot */}
                  <div
                    className="h-28 w-full bg-cover bg-center relative"
                    style={{
                      backgroundImage: `url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&auto=format&fit=crop&q=80')`,
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 to-transparent" />
                  </div>

                  {/* Profile info section matching screenshot */}
                  <div className="px-4 pb-4 -mt-10 relative">
                    <div className="flex items-end justify-between mb-2">
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-18 h-18 rounded-full object-cover ring-4 ring-white shadow-md bg-white"
                      />
                      <button
                        onClick={() => {
                          if (isEditingBio) handleSaveBio();
                          else setIsEditingBio(true);
                        }}
                        className="px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3 h-3 text-purple-600" />
                        <span>{isEditingBio ? 'Save' : 'Edit Profile'}</span>
                      </button>
                    </div>

                    <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                      {user.name}
                    </h3>
                    <p className="text-xs text-purple-600 font-semibold mb-2">{user.handle}</p>

                    {/* Bio matching screenshot */}
                    {isEditingBio ? (
                      <textarea
                        value={bioInput}
                        onChange={(e) => setBioInput(e.target.value)}
                        rows={2}
                        className="w-full text-xs p-2 rounded-lg border border-purple-300 focus:outline-none bg-purple-50/50 mb-3"
                      />
                    ) : (
                      <p className="text-xs text-slate-600 leading-relaxed mb-3 font-medium">
                        {bioInput}
                      </p>
                    )}

                    {/* Stats Counter matching screenshot: 245 Friends • 12 Posts • 8 Groups */}
                    <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-white rounded-2xl border border-slate-200/70 shadow-2xs mb-3 text-center">
                      <div>
                        <span className="block text-sm font-extrabold text-slate-900">
                          {user.friendsCount}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Friends</span>
                      </div>
                      <div className="border-x border-slate-100">
                        <span className="block text-sm font-extrabold text-slate-900">
                          {user.postsCount}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Posts</span>
                      </div>
                      <div>
                        <span className="block text-sm font-extrabold text-slate-900">
                          {user.groupsCount}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">Groups</span>
                      </div>
                    </div>

                    {/* Now Playing Bar matching screenshot: Good Days - SZA */}
                    <div className="p-3 bg-slate-900 text-white rounded-2xl shadow-xs mb-3">
                      <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1.5 uppercase font-bold tracking-wider">
                        <span>Now Playing</span>
                        <span className="text-emerald-400 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Spotify
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <img
                          src={user.nowPlaying?.albumArt}
                          alt="Album Art"
                          className="w-9 h-9 rounded-lg object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-white truncate">
                            {user.nowPlaying?.title || 'Good Days'}
                          </p>
                          <p className="text-[10px] text-slate-300 truncate">
                            {user.nowPlaying?.artist || 'SZA'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 text-slate-300">
                          <Volume2 className="w-3.5 h-3.5" />
                          <SkipForward className="w-3.5 h-3.5 cursor-pointer hover:text-white" />
                        </div>
                      </div>
                    </div>

                    {/* Student Badges */}
                    <div className="bg-white p-3 rounded-2xl border border-slate-200/70 shadow-2xs">
                      <h4 className="text-[11px] font-bold text-slate-800 mb-2">Student Badges</h4>
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                          🏆 Dean's List
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          ⚡ Top Study Contributor
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-pink-100 text-pink-700">
                          💜 Peer Tutor
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'ai' && (
                <div className="p-4 space-y-3">
                  <div className="bg-purple-600 text-white p-4 rounded-2xl">
                    <h3 className="text-sm font-bold flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4" /> AI Study Tools
                    </h3>
                    <p className="text-xs text-purple-100 mt-1">
                      Summarize, ask questions, or generate quizzes directly on mobile!
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      onClose();
                      onOpenAIAssistant();
                    }}
                    className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-xs"
                  >
                    Launch AI Chat Drawer
                  </button>
                </div>
              )}

              {activeTab === 'home' && (
                <div className="p-4 space-y-3">
                  <div className="p-3 bg-white rounded-2xl border border-slate-200">
                    <p className="text-xs font-bold text-slate-800">Daniel Reyes</p>
                    <p className="text-[11px] text-slate-600 mt-1">
                      Just finished my project proposal! 🎉 Thanks for feedback!
                    </p>
                    <span className="text-[10px] text-purple-600 font-semibold block mt-1">
                      ❤️ 24 likes
                    </span>
                  </div>
                </div>
              )}

              {activeTab === 'messages' && (
                <div className="p-4 space-y-2">
                  <div className="p-3 bg-white rounded-xl border border-slate-200 flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-purple-200 text-purple-800 flex items-center justify-center font-bold text-xs">
                      DR
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-800">Daniel Reyes</p>
                      <p className="text-[11px] text-slate-500">Thanks for checking my slide deck!</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'search' && (
                <div className="p-4">
                  <input
                    type="text"
                    placeholder="Search notes, exams..."
                    className="w-full text-xs p-2.5 bg-white border border-slate-200 rounded-xl"
                  />
                </div>
              )}

            </div>

            {/* Bottom Tab Bar matching screenshot: Home, AI Tools, Search, Messages, Profile */}
            <div className="bg-white border-t border-slate-200 px-3 py-2 flex items-center justify-around z-20">
              <button
                onClick={() => setActiveTab('home')}
                className={`flex flex-col items-center gap-0.5 ${
                  activeTab === 'home' ? 'text-purple-600 font-bold' : 'text-slate-400'
                }`}
              >
                <Home className="w-4 h-4" />
                <span className="text-[9px]">Home</span>
              </button>

              <button
                onClick={() => setActiveTab('ai')}
                className={`flex flex-col items-center gap-0.5 ${
                  activeTab === 'ai' ? 'text-purple-600 font-bold' : 'text-slate-400'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span className="text-[9px]">AI Tools</span>
              </button>

              <button
                onClick={() => setActiveTab('search')}
                className={`flex flex-col items-center gap-0.5 ${
                  activeTab === 'search' ? 'text-purple-600 font-bold' : 'text-slate-400'
                }`}
              >
                <Search className="w-4 h-4" />
                <span className="text-[9px]">Search</span>
              </button>

              <button
                onClick={() => setActiveTab('messages')}
                className={`flex flex-col items-center gap-0.5 relative ${
                  activeTab === 'messages' ? 'text-purple-600 font-bold' : 'text-slate-400'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span className="text-[9px]">Messages</span>
                <span className="absolute -top-1 right-2 w-1.5 h-1.5 rounded-full bg-red-500" />
              </button>

              <button
                onClick={() => setActiveTab('profile')}
                className={`flex flex-col items-center gap-0.5 ${
                  activeTab === 'profile' ? 'text-purple-600 font-bold' : 'text-slate-400'
                }`}
              >
                <User className="w-4 h-4" />
                <span className="text-[9px]">Profile</span>
              </button>
            </div>

            {/* Bottom Home Indicator Bar */}
            <div className="w-28 h-1 bg-slate-900 rounded-full mx-auto my-1.5 shrink-0" />

          </div>
        </div>
      </div>
    </div>
  );
};
