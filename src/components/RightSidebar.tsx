import React from 'react';
import { Download, UserPlus, Check, Users, FileText, } from 'lucide-react';
import { SuggestedFriend, StudyGroup, StudyResource } from '../types';

interface RightSidebarProps {
  suggestedFriends: SuggestedFriend[];
  studyGroups: StudyGroup[];
  trendingResources: StudyResource[];
  onToggleFriend: (id: string) => void;
  onToggleGroup: (id: string) => void;
  onViewResource: (resource: StudyResource) => void;
  onNavigate: (tab: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({
  suggestedFriends,
  studyGroups,
  trendingResources,
  onToggleFriend,
  onToggleGroup,
  onViewResource,
  onNavigate,
}) => {
  return (
    <aside className="w-72 lg:w-80 shrink-0 space-y-4 py-4 pl-1">
      {/* 1. Suggested Friends Card */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">Suggested Friends</h3>
          <button
            onClick={() => onNavigate('friends')}
            className="text-[11px] font-semibold text-purple-600 hover:text-purple-700 hover:underline cursor-pointer"
          >
            See All
          </button>
        </div>

        <div className="space-y-3">
          {suggestedFriends.map((friend) => (
            <div key={friend.id} className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={friend.avatar}
                  alt={friend.name}
                  className="w-9 h-9 rounded-full object-cover shrink-0 ring-1 ring-slate-100"
                />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate hover:text-purple-600 cursor-pointer">
                    {friend.name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">{friend.major}</p>
                </div>
              </div>

              <button
                onClick={() => onToggleFriend(friend.id)}
                className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                  friend.status === 'pending'
                    ? 'bg-purple-100 text-purple-700 border border-purple-200'
                    : friend.status === 'friends'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-100'
                }`}
              >
                {friend.status === 'pending' ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Requested</span>
                  </>
                ) : friend.status === 'friends' ? (
                  <>
                    <Check className="w-3 h-3" />
                    <span>Friends</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3 h-3" />
                    <span>Add Friend</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Study Groups Card */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">Study Groups</h3>
          <button
            onClick={() => onNavigate('groups')}
            className="text-[11px] font-semibold text-purple-600 hover:text-purple-700 hover:underline cursor-pointer"
          >
            See All
          </button>
        </div>

        <div className="space-y-3">
          {studyGroups.map((group) => (
            <div key={group.id} className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-9 h-9 rounded-xl bg-gradient-to-br ${group.iconBg} text-white flex items-center justify-center shrink-0 shadow-2xs`}
                >
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate hover:text-purple-600 cursor-pointer">
                    {group.name}
                  </p>
                  <p className="text-[10px] text-slate-400">{group.membersCount}</p>
                </div>
              </div>

              <button
                onClick={() => onToggleGroup(group.id)}
                className={`text-[11px] font-semibold px-3 py-1 rounded-lg transition-all shrink-0 cursor-pointer ${
                  group.joined
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-100'
                }`}
              >
                {group.joined ? 'Joined' : 'Join'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Trending Resources Card */}
      <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-slate-900 tracking-tight">Trending Resources</h3>
          <button
            onClick={() => onNavigate('resources')}
            className="text-[11px] font-semibold text-purple-600 hover:text-purple-700 hover:underline cursor-pointer"
          >
            See All
          </button>
        </div>

        <div className="space-y-3">
          {trendingResources.map((res) => (
            <div
              key={res.id}
              className="flex items-center justify-between gap-2.5 p-2 rounded-xl hover:bg-slate-50 transition-colors group"
            >
              <div
                onClick={() => onViewResource(res)}
                className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 truncate group-hover:text-purple-600">
                    {res.title}
                  </p>
                  <p className="text-[10px] text-slate-400">{res.uploadedAgo}</p>
                </div>
              </div>

              <button
                onClick={() => onViewResource(res)}
                title="Preview & Download"
                className="p-1.5 rounded-lg text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors cursor-pointer shrink-0"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
};
