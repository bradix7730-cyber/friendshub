import React from 'react';
import { MessageSquareText, FileText, CheckSquare, Search, Sparkles } from 'lucide-react';

interface FeaturedAIToolsProps {
  onSelectTool: (tool: 'chat' | 'summarize' | 'quiz' | 'search') => void;
}

export const FeaturedAITools: React.FC<FeaturedAIToolsProps> = ({ onSelectTool }) => {
  const tools = [
    {
      id: 'chat' as const,
      name: 'AI Chat',
      desc: 'Ask anything',
      icon: MessageSquareText,
      iconColor: 'text-purple-600',
      iconBg: 'bg-purple-100',
      borderHover: 'hover:border-purple-300 hover:shadow-purple-100/50',
    },
    {
      id: 'summarize' as const,
      name: 'Summarize',
      desc: 'Notes / Articles',
      icon: FileText,
      iconColor: 'text-emerald-600',
      iconBg: 'bg-emerald-100',
      borderHover: 'hover:border-emerald-300 hover:shadow-emerald-100/50',
    },
    {
      id: 'quiz' as const,
      name: 'Study Quiz',
      desc: 'Practice & Learn',
      icon: CheckSquare,
      iconColor: 'text-indigo-600',
      iconBg: 'bg-indigo-100',
      borderHover: 'hover:border-indigo-300 hover:shadow-indigo-100/50',
    },
    {
      id: 'search' as const,
      name: 'Search',
      desc: 'Find Resources',
      icon: Search,
      iconColor: 'text-teal-600',
      iconBg: 'bg-teal-100',
      borderHover: 'hover:border-teal-300 hover:shadow-teal-100/50',
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4">
      {/* Header with "NEW" badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900 tracking-tight">Featured AI Tools</h3>
          <span className="text-[10px] font-bold text-white bg-blue-600 px-2 py-0.5 rounded-full uppercase tracking-wider">
            NEW
          </span>
        </div>
        <span className="text-xs text-purple-600 font-semibold cursor-pointer hover:underline flex items-center gap-1">
          <Sparkles className="w-3 h-3" />
          <span>Explore All Tools</span>
        </span>
      </div>

      {/* 4 Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => onSelectTool(t.id)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border border-slate-100 bg-slate-50/60 hover:bg-white text-center transition-all duration-150 cursor-pointer shadow-2xs hover:shadow-sm ${t.borderHover} group`}
            >
              <div
                className={`w-10 h-10 rounded-xl ${t.iconBg} ${t.iconColor} flex items-center justify-center mb-2 group-hover:scale-105 transition-transform`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-xs font-bold text-slate-800 tracking-tight">{t.name}</span>
              <span className="text-[10px] text-slate-500 font-medium mt-0.5">{t.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
