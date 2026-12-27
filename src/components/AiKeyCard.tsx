import React, { useEffect, useState } from 'react';
import { Sparkles, Trash2 } from 'lucide-react';
import { api, errorMessage } from '../utils/api';

type Provider = 'gemini' | 'anthropic';

const PROVIDERS: Record<Provider, { title: string; badge: string; steps: string[]; placeholder: string; note: string }> = {
  gemini: {
    title: 'Gemini (free)',
    badge: 'Free',
    steps: [
      'Open aistudio.google.com and sign in with your Gmail.',
      'Press Get API key, then Create API key.',
      'Copy the key (it starts with AIza) and paste it below.',
    ],
    placeholder: 'AIza…',
    note: 'Free limits come from your own Google account.',
  },
  anthropic: {
    title: 'Claude (paid)',
    badge: 'Paid',
    steps: [
      'Open console.anthropic.com and sign in.',
      'Add credits under Billing, then go to Settings > API Keys.',
      'Press Create Key, copy it (it starts with sk-ant-), and paste it below.',
    ],
    placeholder: 'sk-ant-…',
    note: 'You pay Anthropic directly for what you use. You can set a spend limit in the console.',
  },
};

// Each user chooses the AI and uses their own key. Nothing is paid from the server owner's account.
export const AiKeyCard: React.FC = () => {
  const [saved, setSaved] = useState<boolean | null>(null);
  const [current, setCurrent] = useState<Provider | null>(null);
  const [open, setOpen] = useState(false);
  const [provider, setProvider] = useState<Provider>('gemini');
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = () =>
    api<{ user: { aiKeySaved: boolean; aiProvider: Provider | null } }>('GET', '/api/me')
      .then((d) => {
        setSaved(d.user.aiKeySaved);
        setCurrent(d.user.aiProvider);
        setProvider(d.user.aiProvider ?? 'gemini');
      })
      .catch(() => setSaved(false));

  useEffect(() => {
    load();
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api('POST', '/api/me/ai-key', { provider, key: key.trim() });
      setKey('');
      setOpen(false);
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    setError(null);
    try {
      await api('POST', '/api/me/ai-key/delete', {});
      load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const info = PROVIDERS[provider];

  return (
    <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <Sparkles className="w-4 h-4 text-purple-600" /> AI assistant
        </h3>
        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${saved ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
          {saved === null ? '…' : saved && current ? PROVIDERS[current].title : 'Not set'}
        </span>
      </div>

      {!open && (
        <div className="mt-3 flex items-center gap-3">
          <button type="button" onClick={() => setOpen(true)} className="text-xs font-semibold text-purple-600 cursor-pointer">
            {saved ? 'Change AI or key' : 'Choose AI and add my key'}
          </button>
          {saved && (
            <button type="button" onClick={remove} disabled={busy} className="flex items-center gap-1 text-xs font-semibold text-rose-600 cursor-pointer disabled:opacity-50">
              <Trash2 className="w-3 h-3" /> Remove
            </button>
          )}
        </div>
      )}

      {open && (
        <form onSubmit={save} className="mt-3 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PROVIDERS) as Provider[]).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setProvider(p)}
                className={`p-3 rounded-xl border text-left cursor-pointer ${
                  provider === p ? 'border-purple-500 bg-purple-50' : 'border-slate-200 bg-white'
                }`}
              >
                <span className="block text-xs font-bold text-slate-900">{PROVIDERS[p].title}</span>
                <span className="block text-[10px] text-slate-500 mt-0.5">{PROVIDERS[p].badge}</span>
              </button>
            ))}
          </div>

          <ol className="text-[11px] text-slate-600 list-decimal pl-4 space-y-1">
            {info.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
          <p className="text-[11px] text-slate-500">{info.note}</p>

          <input
            type="password"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            required
            autoComplete="off"
            placeholder={info.placeholder}
            className="w-full text-xs p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
          />
          {error && <p className="text-[11px] font-medium text-rose-600">{error}</p>}
          <div className="flex gap-2">
            <button type="submit" disabled={busy || !key.trim()} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 disabled:opacity-40 cursor-pointer">
              {busy ? 'Checking…' : 'Save'}
            </button>
            <button type="button" onClick={() => { setOpen(false); setError(null); }} className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 cursor-pointer">
              Cancel
            </button>
          </div>
        </form>
      )}

      {!open && error && <p className="text-[11px] font-medium text-rose-600 mt-2">{error}</p>}
    </div>
  );
};
