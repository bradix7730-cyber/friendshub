import React, { useState } from 'react';
import { 
  CalendarCheck, 
  Plus, 
  Clock, 
  Trash2,
  Check,
} from 'lucide-react';
import { Assignment } from '../types';

interface AssignmentsViewProps {
  assignments: Assignment[];
  onAddAssignment: (assignment: Assignment) => void;
  onToggleStatus: (id: string) => void;
  onDeleteAssignment: (id: string) => void;
}

export const AssignmentsView: React.FC<AssignmentsViewProps> = ({
  assignments,
  onAddAssignment,
  onToggleStatus,
  onDeleteAssignment,
}) => {
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'completed'>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState('');
  const [course, setCourse] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');

  const filtered = assignments.filter((a) => {
    if (filter === 'all') return true;
    return a.status === filter;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !course.trim()) return;

    onAddAssignment({
      id: `asg-${Date.now()}`,
      title: title.trim(),
      course: course.trim(),
      dueDate: dueDate.trim() || 'Next week',
      status: 'pending',
      priority,
    });

    setTitle('');
    setCourse('');
    setDueDate('');
    setShowAddModal(false);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">Assignment Organizer</h2>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Track due dates, manage tasks, set reminders, and stay on schedule
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-3.5 py-2 bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Assignment</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 my-4">
        {[
          { key: 'all', label: 'All Tasks' },
          { key: 'pending', label: 'To Do' },
          { key: 'in_progress', label: 'In Progress' },
          { key: 'completed', label: 'Completed' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as typeof filter)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
              filter === tab.key
                ? 'bg-rose-100 text-rose-800'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Assignment List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No assignments found in this category.
          </div>
        ) : (
          filtered.map((asg) => {
            const isDone = asg.status === 'completed';
            return (
              <div
                key={asg.id}
                className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                  isDone
                    ? 'bg-slate-50 border-slate-200/60 opacity-70'
                    : 'bg-white border-slate-200 hover:border-purple-200 hover:shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => onToggleStatus(asg.id)}
                    className={`w-5 h-5 rounded-full border flex items-center justify-center cursor-pointer transition-colors ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 hover:border-purple-500 bg-white'
                    }`}
                  >
                    {isDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    <p
                      className={`text-xs font-bold text-slate-900 truncate ${
                        isDone ? 'line-through text-slate-400' : ''
                      }`}
                    >
                      {asg.title}
                    </p>
                    <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-0.5">
                      <span className="font-semibold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
                        {asg.course}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-400" />
                        {asg.dueDate}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                      asg.priority === 'high'
                        ? 'bg-rose-100 text-rose-700'
                        : asg.priority === 'medium'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {asg.priority}
                  </span>

                  <button
                    onClick={() => onDeleteAssignment(asg.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Assignment Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl p-5 w-full max-w-md shadow-2xl border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-3">Add New Assignment</h3>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Assignment Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Calculus Problem Set 5"
                  className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Course</label>
                  <input
                    type="text"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    placeholder="e.g. MATH 302"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Due Date</label>
                  <input
                    type="text"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    placeholder="e.g. Tomorrow 11:59 PM"
                    className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
                  className="w-full text-xs p-2 rounded-xl border border-slate-200 focus:outline-none bg-white"
                >
                  <option value="high">High Priority 🔴</option>
                  <option value="medium">Medium Priority 🟡</option>
                  <option value="low">Low Priority 🔵</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!title.trim() || !course.trim()}
                  className="px-4 py-1.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-white text-xs font-bold rounded-xl"
                >
                  Save Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
