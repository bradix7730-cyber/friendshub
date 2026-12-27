import React, { useEffect, useState } from 'react';
import { Check, UserPlus, Search, X } from 'lucide-react';
import { api, errorMessage } from '../utils/api';

type Relation = 'none' | 'friends' | 'pending_out' | 'pending_in';

interface Person {
  id: string;
  name: string;
  handle: string;
  major: string;
  university?: string;
  avatar: string;
  mutualCount?: number;
  relation?: Relation;
}

interface FriendsData {
  friends: Person[];
  incoming: Person[];
  outgoing: Person[];
}

interface FriendsViewProps {
  onChanged: () => void;
}

const Avatar: React.FC<{ person: Person }> = ({ person }) => (
  <img src={person.avatar} alt={person.name} className="w-10 h-10 rounded-full object-cover shrink-0" />
);

export const FriendsView: React.FC<FriendsViewProps> = ({ onChanged }) => {
  const [data, setData] = useState<FriendsData>({ friends: [], incoming: [], outgoing: [] });
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Person[]>([]);
  const [version, setVersion] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reload = async () => {
    try {
      setData(await api<FriendsData>('GET', '/api/friends'));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  useEffect(() => {
    reload();
  }, []);

  // Search as you type. Waits 300 ms after the last key press.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    const timer = window.setTimeout(async () => {
      try {
        const r = await api<{ people: Person[] }>('GET', `/api/users?q=${encodeURIComponent(q)}`);
        setResults(r.people);
      } catch (err) {
        setError(errorMessage(err));
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [query, version]);

  const act = async (id: string, path: string) => {
    setBusyId(id);
    setError(null);
    try {
      await api('POST', path, { userId: id });
      setVersion((v) => v + 1);
      await reload();
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const respond = async (id: string, accept: boolean) => {
    setBusyId(id);
    setError(null);
    try {
      await api('POST', '/api/friends/respond', { userId: id, accept });
      await reload();
      onChanged();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const searching = query.trim().length >= 2;

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200/80 mb-6">
      <div className="pb-4 border-b border-slate-100">
        <h2 className="text-lg font-extrabold text-slate-900">Friends</h2>
        <p className="text-xs text-slate-500 mt-0.5">{data.friends.length} friends</p>
      </div>

      <div className="relative my-4">
        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search people by name or @handle"
          className="w-full text-xs pl-8 pr-3 py-2 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
        />
      </div>

      {error && <p className="text-xs font-medium text-rose-600 mb-3">{error}</p>}

      {searching ? (
        <div className="space-y-3">
          {results.length === 0 && <p className="text-xs text-slate-500 text-center py-6">No one matches that search.</p>}
          {results.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200">
              <div className="flex items-center gap-3 min-w-0">
                <Avatar person={p} />
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                  <p className="text-[11px] text-slate-500 truncate">{p.handle}</p>
                </div>
              </div>
              {p.relation === 'friends' && (
                <span className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1"><Check className="w-3 h-3" />Friends</span>
              )}
              {p.relation === 'pending_out' && (
                <button type="button" disabled={busyId === p.id} onClick={() => act(p.id, '/api/friends/remove')} className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer disabled:opacity-50">
                  Cancel request
                </button>
              )}
              {p.relation === 'pending_in' && (
                <button type="button" disabled={busyId === p.id} onClick={() => act(p.id, '/api/friends/request')} className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-purple-600 text-white cursor-pointer disabled:opacity-50">
                  Accept
                </button>
              )}
              {(!p.relation || p.relation === 'none') && (
                <button type="button" disabled={busyId === p.id} onClick={() => act(p.id, '/api/friends/request')} className="shrink-0 text-[11px] font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1 bg-purple-50 text-purple-700 border border-purple-100 hover:bg-purple-100 cursor-pointer disabled:opacity-50">
                  <UserPlus className="w-3 h-3" />
                  <span>Add Friend</span>
                </button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {data.incoming.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-900 mb-2">Friend requests ({data.incoming.length})</h3>
              <div className="space-y-3">
                {data.incoming.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-purple-200 bg-purple-50/40">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar person={p} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{p.handle}</p>
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button type="button" disabled={busyId === p.id} onClick={() => respond(p.id, true)} className="text-[11px] font-semibold px-3 py-1.5 rounded-lg bg-purple-600 text-white cursor-pointer disabled:opacity-50">
                        Accept
                      </button>
                      <button type="button" disabled={busyId === p.id} onClick={() => respond(p.id, false)} className="text-[11px] font-semibold px-2 py-1.5 rounded-lg bg-slate-100 text-slate-700 cursor-pointer disabled:opacity-50">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.outgoing.length > 0 && (
            <div>
              <h3 className="text-xs font-bold text-slate-900 mb-2">Sent requests</h3>
              <div className="space-y-2">
                {data.outgoing.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-slate-200">
                    <p className="text-xs text-slate-700 truncate">{p.name}</p>
                    <button type="button" disabled={busyId === p.id} onClick={() => act(p.id, '/api/friends/remove')} className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer disabled:opacity-50">
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold text-slate-900 mb-2">My friends</h3>
            {data.friends.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No friends yet. Search for a name above to add your first friend.</p>
            ) : (
              <div className="space-y-3">
                {data.friends.map((p) => (
                  <div key={p.id} className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-slate-200">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar person={p} />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{p.name}</p>
                        <p className="text-[11px] text-slate-500 truncate">{p.major || p.handle}</p>
                      </div>
                    </div>
                    <button type="button" disabled={busyId === p.id} onClick={() => act(p.id, '/api/friends/remove')} className="text-[11px] font-semibold text-slate-500 hover:text-rose-600 cursor-pointer disabled:opacity-50">
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
