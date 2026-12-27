import React, { useState } from 'react';

interface SettingItem {
  key: string;
  label: string;
  hint: string;
}

interface SettingSection {
  title: string;
  items: SettingItem[];
}

const sections: SettingSection[] = [
  {
    title: 'Notifications',
    items: [
      { key: 'email', label: 'Email notifications', hint: 'Assignment reminders and group updates' },
      { key: 'push', label: 'Push notifications', hint: 'Messages and tags' },
      { key: 'friendRequests', label: 'Friend requests', hint: 'Get notified when someone adds you' },
    ],
  },
  {
    title: 'Privacy',
    items: [
      { key: 'publicProfile', label: 'Public profile', hint: 'Anyone on friendsHub can see your posts' },
      { key: 'showOnline', label: 'Show online status', hint: 'Let friends see when you are active' },
    ],
  },
  {
    title: 'Study',
    items: [{ key: 'studyReminders', label: 'Daily study reminders', hint: 'A nudge in the evening if you have not studied' }],
  },
];

const initialState: Record<string, boolean> = Object.fromEntries(
  sections.flatMap((s) => s.items.map((i) => [i.key, true]))
);

export const SettingsView: React.FC = () => {
  const [values, setValues] = useState<Record<string, boolean>>(initialState);

  const toggle = (key: string) => setValues((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      <div className="pb-4 border-b border-slate-100">
        <h2 className="text-lg font-extrabold text-slate-900">Settings</h2>
        <p className="text-xs text-slate-500 mt-0.5">Changes apply to this session only.</p>
      </div>

      <div className="space-y-6 mt-4">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-xs font-bold text-slate-900 mb-2">{section.title}</h3>
            <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
              {section.items.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 p-3.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800">{item.label}</p>
                    <p className="text-[11px] text-slate-500">{item.hint}</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={values[item.key]}
                    aria-label={item.label}
                    onClick={() => toggle(item.key)}
                    className={`w-10 h-5 shrink-0 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                      values[item.key] ? 'bg-purple-600' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                        values[item.key] ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
