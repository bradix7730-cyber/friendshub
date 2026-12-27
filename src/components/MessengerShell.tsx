import React, { useState } from 'react';
import { UserProfile } from '../types';
import { MessagesView } from './MessagesView';
import { NotificationCenter, ThreadRef } from './NotificationCenter';
import { AiKeyCard } from './AiKeyCard';

interface MessengerShellProps {
  user: UserProfile;
  onLogout: () => void;
}

// The whole screen for the StudyHub Chat app
export const MessengerShell: React.FC<MessengerShellProps> = ({ user, onLogout }) => {
  const [openThread, setOpenThread] = useState<ThreadRef | null>(null);

  return (
    <div className="min-h-screen bg-slate-50 p-3 pb-10">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-3 px-1">
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            Study<span className="text-[#534AB7]">Hub</span> Chat
          </h1>
          <div className="flex items-center gap-3">
            <NotificationCenter onOpen={setOpenThread} />
            <button type="button" onClick={onLogout} className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer">
              Log out
            </button>
          </div>
        </div>
        <AiKeyCard />
        <MessagesView currentUser={user} openThread={openThread} onOpened={() => setOpenThread(null)} />
      </div>
    </div>
  );
};
