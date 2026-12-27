import React, { useState } from 'react';
import { 
  Search, 
  Bell, 
  MessageSquare, 
  ChevronDown, 
  Smartphone, 
  Sparkles, 
  X,
} from 'lucide-react';
import { Logo } from './Logo';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenMobileMockup: () => void;
  onOpenAIAssistant: () => void;
  onNavigate: (tab: string) => void;
  onLogout?: () => void;
  activeTab: string;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  searchQuery,
  onSearchChange,
  onOpenMobileMockup,
  onOpenAIAssistant,
  onNavigate,
  onLogout,
}) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [userStatus, setUserStatus] = useState<UserProfile['status']>(user.status);

  const [notifications, setNotifications] = useState<Array<Record<string, any>>>([]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-3 sm:gap-6">
          
          {/* Left: Brand Logo */}
          <div 
            onClick={() => onNavigate('home')} 
            className="cursor-pointer hover:opacity-90 transition-opacity shrink-0"
          >
            <Logo size="md" showTagline={false} />
          </div>

          {/* Middle: Global Search Bar */}
          <div className="flex-1 max-w-xl relative">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search friends, groups, or study resources..."
                className="w-full pl-10 pr-10 py-2 bg-slate-50 hover:bg-slate-100/70 focus:bg-white text-sm text-slate-900 placeholder:text-slate-400 rounded-full border border-slate-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all shadow-2xs"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 rounded-full"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Icons & User Dropdown */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* Mobile View Preview Switcher */}
            <button
              onClick={onOpenMobileMockup}
              title="Preview Mobile App Mockup (from design)"
              className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100/80 border border-purple-200/60 rounded-full transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Mobile View</span>
            </button>

            {/* Quick AI Assistant Trigger */}
            <button
              onClick={onOpenAIAssistant}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 rounded-full shadow-xs hover:shadow-sm transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">AI Assistant</span>
            </button>

            {/* Notifications with Red Indicator */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse" />
              </button>

              {/* Notifications Dropdown Panel */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <h4 className="text-sm font-bold text-slate-800">Notifications</h4>
                    <span className="text-[11px] font-semibold text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full">
                      {unreadCount} Unread
                    </span>
                  </div>
                  <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto mt-2">
                    {notifications.map((item) => (
                      <div
                        key={item.id}
                        className={`py-2.5 px-2 rounded-xl transition-colors ${
                          !item.read ? 'bg-purple-50/40' : 'hover:bg-slate-50'
                        }`}
                      >
                        <p className="text-xs font-medium text-slate-800">{item.title}</p>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{item.time}</span>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={() => setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))}
                    className="w-full mt-3 py-1.5 text-center text-xs font-semibold text-purple-600 hover:text-purple-700 bg-purple-50/50 rounded-lg hover:bg-purple-50 transition-colors"
                  >
                    Mark all as read
                  </button>
                </div>
              )}
            </div>

            {/* Messages Icon */}
            <button
              onClick={() => onNavigate('messages')}
              className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors cursor-pointer"
              title="Messages"
            >
              <MessageSquare className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 min-w-4 h-4 px-1 bg-red-500 text-[10px] font-bold text-white flex items-center justify-center rounded-full ring-2 ring-white">
                3
              </span>
            </button>

            {/* User Profile Trigger Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <div className="relative">
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/30"
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-white ${
                      userStatus === 'studying'
                        ? 'bg-purple-500'
                        : userStatus === 'online'
                        ? 'bg-emerald-500'
                        : 'bg-amber-500'
                    }`}
                  />
                </div>
                <span className="hidden lg:inline text-xs font-semibold text-slate-700">
                  {user.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {/* Profile Dropdown Menu */}
              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50">
                  <div className="flex items-center gap-3 p-2 border-b border-slate-100">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-500/20"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{user.handle}</p>
                    </div>
                  </div>

                  {/* Status Picker */}
                  <div className="py-2 border-b border-slate-100">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                      Current Status
                    </p>
                    <div className="flex items-center gap-1">
                      {[
                        { key: 'studying', label: 'Studying 📚', color: 'bg-purple-100 text-purple-700' },
                        { key: 'online', label: 'Online ⚡', color: 'bg-emerald-100 text-emerald-700' },
                        { key: 'busy', label: 'Busy 🎯', color: 'bg-amber-100 text-amber-700' },
                      ].map((st) => (
                        <button
                          key={st.key}
                          onClick={() => setUserStatus(st.key as UserProfile['status'])}
                          className={`text-[11px] font-medium px-2 py-1 rounded-lg transition-all ${
                            userStatus === st.key
                              ? `${st.color} font-bold ring-1 ring-purple-300`
                              : 'text-slate-600 hover:bg-slate-100'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        onNavigate('profile');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-colors"
                    >
                      View Profile
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('assignments');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-colors"
                    >
                      My Assignments
                    </button>
                    <button
                      onClick={() => {
                        onNavigate('settings');
                        setShowProfileMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-purple-50 hover:text-purple-700 rounded-xl transition-colors"
                    >
                      Settings & Privacy
                    </button>
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        onLogout?.();
                      }}
                      className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

        </div>
      </div>
    </header>
  );
};
