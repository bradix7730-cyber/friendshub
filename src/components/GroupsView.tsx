import React, { useState } from 'react';
import { Users, Search, Plus, X } from 'lucide-react';
import { StudyGroup } from '../types';
import { errorMessage } from '../utils/api';

export const GROUP_CATEGORIES = ['Academic', 'Project', 'Exam prep', 'Activity', 'Social', 'Other'];

interface GroupsViewProps {
  groups: StudyGroup[];
  onToggleGroup: (id: string) => Promise<void>;
  onCreateGroup: (input: { name: string; category: string; description: string }) => Promise<void>;
  onDeleteGroup: (id: string) => Promise<void>;
}

export const GroupsView: React.FC<GroupsViewProps> = ({ groups, onToggleGroup, onCreateGroup, onDeleteGroup }) => {
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [category, setCategory] = useState(GROUP_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const visible = groups.filter((g) => !q || g.name.toLowerCase().includes(q) || g.category.toLowerCase().includes(q));
  const joinedCount = groups.filter((g) => g.joined).length;

  const create = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await onCreateGroup({ name: name.trim(), category, description: description.trim() });
      setName('');
      setDescription('');
      setShowCreate(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const run = async (fn: () => Promise<void>) => {
    setError(null);
    try {
      await fn();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      <div className="pb-4 border-b border-slate-100 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-900">Study groups</h2>
          <p className="text-xs text-slate-500 mt-0.5">You are in {joinedCount} of {groups.length} groups</p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 cursor-pointer"
        >
          {showCreate ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{showCreate ? 'Cancel' : 'Create group'}</span>
        </button>
      </div>

      {showCreate && (
        <form onSubmit={create} className="mt-4 p-4 rounded-2xl border border-purple-200 bg-purple-50/40 space-y-3">
          <div>
            <label htmlFor="grp-name" className="text-[11px] font-semibold text-slate-600">Group name</label>
            <input
              id="grp-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={3}
              maxLength={60}
              placeholder="e.g. Calculus Finals Squad"
              className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <div>
            <label htmlFor="grp-cat" className="text-[11px] font-semibold text-slate-600">Category</label>
            <select
              id="grp-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-500"
            >
              {GROUP_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="grp-desc" className="text-[11px] font-semibold text-slate-600">Description (optional)</label>
            <textarea
              id="grp-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={300}
              rows={2}
              placeholder="What will this group do? Study sessions, activities, or project work."
              className="w-full mt-1 text-sm p-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-purple-500"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="w-full py-2.5 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Creating…' : 'Create group'}
          </button>
        </form>
      )}

      <div className="relative my-4">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search groups"
          className="w-full text-xs pl-8 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
        />
      </div>

      {error && <p className="text-xs font-medium text-rose-600 mb-3">{error}</p>}

      <div className="space-y-3">
        {groups.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-8">No groups yet. Press Create group to start one.</p>
        )}
        {groups.length > 0 && visible.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-6">No groups match your search.</p>
        )}

        {visible.map((group) => (
          <div key={group.id} className="p-4 rounded-2xl border border-slate-200 hover:border-purple-200 transition-colors">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${group.iconBg} text-white flex items-center justify-center shrink-0`}>
                  <Users className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{group.name}</p>
                  <p className="text-[11px] text-slate-500">{group.membersCount} • {group.category}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => run(() => onToggleGroup(group.id))}
                  className={`text-[11px] font-semibold px-3 py-1.5 rounded-lg cursor-pointer transition-colors ${
                    group.joined
                      ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      : 'bg-purple-50 text-purple-700 border border-purple-100 hover:bg-purple-100'
                  }`}
                >
                  {group.joined ? 'Leave' : 'Join'}
                </button>
                {group.isOwner && (
                  <button
                    type="button"
                    onClick={() => run(() => onDeleteGroup(group.id))}
                    className="text-[11px] font-semibold px-2 py-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                  >
                    Delete
                  </button>
                )}
              </div>
            </div>
            {group.description && <p className="text-xs text-slate-600 mt-2 leading-relaxed">{group.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
};
