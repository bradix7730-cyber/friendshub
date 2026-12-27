import React from 'react';
import { 
  Bot, 
  Search, 
  Calendar, 
  FileText, 
  ArrowRight, 
  Check, 
} from 'lucide-react';

interface BottomToolsBannerProps {
  onSelectFeature: (feature: 'assistant' | 'search' | 'assignments' | 'document') => void;
}

export const BottomToolsBanner: React.FC<BottomToolsBannerProps> = ({ onSelectFeature }) => {
  return (
    <section className="mt-8 pt-8 border-t border-slate-200/80 select-none">
      
      {/* Top Banner Heading */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-6 gap-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              AI-Powered Student Tools
            </h2>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
              Workspace Core
            </span>
          </div>
          <p className="text-sm font-semibold text-purple-600">
            Study smarter, not harder.
          </p>
        </div>

        {/* Hand-drawn cursive slogan matching screenshot */}
        <div className="hidden lg:block">
          <p className="font-handwriting text-2xl text-purple-700 font-bold rotate-[-1.5deg] tracking-wide">
            Better Students Build a Brighter Future 💜
          </p>
        </div>
      </div>

      {/* 4 Cards Grid matching screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: AI Study Assistant (Purple) */}
        <div 
          onClick={() => onSelectFeature('assistant')}
          className="bg-purple-50/70 hover:bg-purple-50 rounded-2xl p-5 border border-purple-200/80 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Bot className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">AI Study Assistant</h3>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 font-medium my-4">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Ask questions</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Get explanations</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Summarize notes</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />
                <span>Generate quizzes</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 flex justify-end">
            <button className="w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center group-hover:bg-purple-700 transition-colors shadow-2xs">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 2: AI Student Work Search (Teal / Cyan) */}
        <div 
          onClick={() => onSelectFeature('search')}
          className="bg-teal-50/70 hover:bg-teal-50 rounded-2xl p-5 border border-teal-200/80 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">AI Student Work Search</h3>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 font-medium my-4">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Search your notes</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Find study resources</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Discover documents</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                <span>Get quick answers</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 flex justify-end">
            <button className="w-8 h-8 rounded-full bg-teal-600 text-white flex items-center justify-center group-hover:bg-teal-700 transition-colors shadow-2xs">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 3: Assignment Organizer (Rose / Pink) */}
        <div 
          onClick={() => onSelectFeature('assignments')}
          className="bg-rose-50/70 hover:bg-rose-50 rounded-2xl p-5 border border-rose-200/80 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <Calendar className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Assignment Organizer</h3>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 font-medium my-4">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Track due dates</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Manage tasks</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Set reminders</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                <span>Stay on schedule</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 flex justify-end">
            <button className="w-8 h-8 rounded-full bg-rose-500 text-white flex items-center justify-center group-hover:bg-rose-600 transition-colors shadow-2xs">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

        {/* Card 4: Document Helper (Amber / Gold) */}
        <div 
          onClick={() => onSelectFeature('document')}
          className="bg-amber-50/70 hover:bg-amber-50 rounded-2xl p-5 border border-amber-200/80 transition-all duration-200 hover:shadow-md cursor-pointer flex flex-col justify-between group"
        >
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Document Helper</h3>
            </div>

            <ul className="space-y-1.5 text-xs text-slate-700 font-medium my-4">
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Upload files</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Extract key points</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Make revision notes</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                <span>Find relevant info</span>
              </li>
            </ul>
          </div>

          <div className="pt-2 flex justify-end">
            <button className="w-8 h-8 rounded-full bg-amber-500 text-white flex items-center justify-center group-hover:bg-amber-600 transition-colors shadow-2xs">
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
