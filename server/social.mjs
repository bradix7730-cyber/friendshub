// Accounts, profiles, friends, and messages. Each route is a small function that receives the logged-in user.
import { db, save, newId } from './store.mjs';
import { hashPassword, verifyPassword, newToken, hashToken, avatarFor, bannerFor } from './auth.mjs';
import { HttpError, isNonEmptyString } from './lib.mjs';
import { encryptKey, decryptKey, looksLikeGeminiKey, assertSecretReady } from './keys.mjs';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SESSION_DAYS = 30;
const MAX_FAILS = 10;
const LOCK_MS = 15 * 60 * 1000;
const failedLogins = new Map();

// ---------- helpers ----------

const createSession = (userId) => {
  const token = newToken();
  db().sessions[hashToken(token)] = { userId, createdAt: Date.now() };
  return token;
};

export function sessionUser(token) {
  const key = hashToken(token);
  const session = db().sessions[key];
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_DAYS * 24 * 60 * 60 * 1000) {
    delete db().sessions[key];
    save();
    return null;
  }
  return db().users.find((u) => u.id === session.userId) ?? null;
}

const userById = (id) => db().users.find((u) => u.id === id);

const findFriendship = (x, y) =>
  db().friendships.find((f) => (f.a === x && f.b === y) || (f.a === y && f.b === x));

const friendIds = (uid) =>
  db()
    .friendships.filter((f) => f.status === 'accepted' && (f.a === uid || f.b === uid))
    .map((f) => (f.a === uid ? f.b : f.a));

const mutualCount = (uid, otherId) => {
  const mine = new Set(friendIds(uid));
  return friendIds(otherId).filter((id) => mine.has(id)).length;
};

// none | friends | pending_out (I sent it) | pending_in (they sent it)
const relation = (uid, otherId) => {
  const f = findFriendship(uid, otherId);
  if (!f) return 'none';
  if (f.status === 'accepted') return 'friends';
  return f.requestedBy === uid ? 'pending_out' : 'pending_in';
};

const makeHandle = (name) => {
  const base = name.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || 'user';
  let handle;
  do {
    handle = `@${base}${Math.floor(1000 + Math.random() * 9000)}`;
  } while (db().users.some((u) => u.handle === handle));
  return handle;
};

// What the logged-in user sees about themselves (includes email)
const ownProfile = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  handle: u.handle,
  major: u.major,
  year: u.year,
  university: u.university,
  bio: u.bio,
  avatar: u.avatar,
  banner: u.banner,
  profileSong: u.profileSong,
  status: 'online',
  friendsCount: friendIds(u.id).length,
  aiKeySaved: Boolean(u.aiKeyEnc),
  aiProvider: u.aiKeyEnc ? (u.aiProvider || 'gemini') : null,
});

// What other people see (never the email)
const publicProfile = (u) => ({
  id: u.id,
  name: u.name,
  handle: u.handle,
  major: u.major,
  university: u.university,
  avatar: u.avatar,
  status: 'online',
});

const requireString = (value, label) => {
  if (typeof value !== 'string' || value.trim() === '') throw new HttpError(400, `${label} is required.`);
  return value.trim();
};

// ---------- auth ----------

const signup = async ({ body }) => {
  const name = isNonEmptyString(body.name, 40) ? body.name.trim() : '';
  if (name.length < 2) throw new HttpError(400, 'Name must be 2 to 40 characters.');

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!EMAIL.test(email) || email.length > 120) throw new HttpError(400, 'Enter a valid email address.');

  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 200) throw new HttpError(400, 'Password must be 8 to 200 characters.');

  if (db().users.some((u) => u.email === email)) {
    throw new HttpError(409, 'An account with this email already exists. Try logging in.');
  }

  const user = {
    id: newId(),
    name,
    email,
    handle: makeHandle(name),
    passwordHash: hashPassword(password),
    major: '',
    year: '',
    university: '',
    bio: '',
    avatar: avatarFor(name),
    banner: bannerFor(),
    profileSong: '',
    createdAt: new Date().toISOString(),
  };
  db().users.push(user);
  const token = createSession(user.id);
  save();
  return { token, user: ownProfile(user) };
};

const login = async ({ body }) => {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const now = Date.now();

  const record = failedLogins.get(email);
  if (record && record.resetAt > now && record.count >= MAX_FAILS) {
    throw new HttpError(429, 'Too many failed attempts. Try again in 15 minutes.');
  }

  const user = db().users.find((u) => u.email === email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    const current = record && record.resetAt > now ? record : { count: 0, resetAt: now + LOCK_MS };
    current.count += 1;
    failedLogins.set(email, current);
    throw new HttpError(401, 'Wrong email or password.');
  }

  failedLogins.delete(email);
  const token = createSession(user.id);
  save();
  return { token, user: ownProfile(user) };
};

const logout = async ({ token }) => {
  delete db().sessions[hashToken(token)];
  save();
  return { ok: true };
};

// ---------- profile ----------

const getMe = async ({ user }) => ({ user: ownProfile(user) });

// Saves the user's own key (Gemini or Claude), after checking it with that provider
const saveAiKey = async ({ user, body }) => {
  const provider = body.provider === 'anthropic' ? 'anthropic' : 'gemini';
  const key = typeof body.key === 'string' ? body.key.trim() : '';
  if (provider === 'gemini' && !looksLikeGeminiKey(key)) {
    throw new HttpError(400, 'That does not look like a Gemini key. Copy the whole key with the Copy key button.');
  }
  if (provider === 'anthropic' && !/^sk-ant-[A-Za-z0-9_-]{20,}$/.test(key)) {
    throw new HttpError(400, 'That does not look like a Claude key. It starts with sk-ant-.');
  }
  assertSecretReady();

  let res;
  try {
    res = provider === 'gemini'
      ? await fetch('https://generativelanguage.googleapis.com/v1beta/models', { headers: { 'x-goog-api-key': key } })
      : await fetch('https://api.anthropic.com/v1/models', { headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01' } });
  } catch {
    throw new HttpError(502, 'Could not reach the AI provider to check the key. Try again.');
  }
  if (!res.ok) {
    throw new HttpError(400, `${provider === 'gemini' ? 'Google' : 'Anthropic'} did not accept this key. Check it and try again.`);
  }
  user.aiProvider = provider;
  user.aiKeyEnc = encryptKey(key);
  save();
  return { user: ownProfile(user) };
};

const removeAiKey = async ({ user }) => {
  delete user.aiKeyEnc;
  save();
  return { user: ownProfile(user) };
};

// The user's own key, or null. Only used on the server, never sent to the app.
export const userAiKey = (user) => (user.aiKeyEnc ? decryptKey(user.aiKeyEnc) : null);

const updateMe = async ({ user, body }) => {
  if (body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (name.length < 2 || name.length > 40) throw new HttpError(400, 'Name must be 2 to 40 characters.');
    user.name = name;
  }
  if (body.avatar !== undefined) {
    if (typeof body.avatar !== 'string' || !/^data:image\/(jpeg|png|webp);base64,/.test(body.avatar) || body.avatar.length > 600_000) {
      throw new HttpError(400, 'Profile photo must be a JPG, PNG, or WebP under about 450 KB.');
    }
    user.avatar = body.avatar;
  }
  const limits = { bio: 300, major: 80, university: 120, year: 40, profileSong: 300 };
  for (const [field, max] of Object.entries(limits)) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== 'string' || body[field].length > max) {
      throw new HttpError(400, `${field} must be text up to ${max} characters.`);
    }
    user[field] = body[field].trim();
  }
  save();
  return { user: ownProfile(user) };
};

// ---------- people and friends ----------

const searchUsers = async ({ user, query }) => {
  const q = (query.get('q') || '').trim().toLowerCase();
  if (q.length < 2) throw new HttpError(400, 'Type at least 2 characters.');
  const people = db()
    .users.filter(
      (u) => u.id !== user.id && (u.name.toLowerCase().includes(q) || u.handle.toLowerCase().includes(q))
    )
    .slice(0, 20)
    .map((u) => ({ ...publicProfile(u), mutualCount: mutualCount(user.id, u.id), relation: relation(user.id, u.id) }));
  return { people };
};

// People you may know: not yet connected, most mutual friends first
const suggestions = async ({ user }) => {
  const people = db()
    .users.filter((u) => u.id !== user.id && relation(user.id, u.id) === 'none')
    .map((u) => ({ ...publicProfile(u), mutualCount: mutualCount(user.id, u.id), relation: 'none' }))
    .sort((a, b) => b.mutualCount - a.mutualCount)
    .slice(0, 4);
  return { people };
};

const listFriends = async ({ user }) => {
  const friends = friendIds(user.id).map((id) => userById(id)).filter(Boolean).map(publicProfile);
  const incoming = db()
    .friendships.filter((f) => f.status === 'pending' && f.requestedBy !== user.id && (f.a === user.id || f.b === user.id))
    .map((f) => userById(f.a === user.id ? f.b : f.a))
    .filter(Boolean)
    .map(publicProfile);
  const outgoing = db()
    .friendships.filter((f) => f.status === 'pending' && f.requestedBy === user.id)
    .map((f) => userById(f.a === user.id ? f.b : f.a))
    .filter(Boolean)
    .map(publicProfile);
  return { friends, incoming, outgoing };
};

const sendRequest = async ({ user, body }) => {
  const targetId = requireString(body.userId, 'User');
  const target = userById(targetId);
  if (!target) throw new HttpError(404, 'User not found.');
  if (target.id === user.id) throw new HttpError(400, 'You cannot add yourself.');

  const existing = findFriendship(user.id, target.id);
  if (existing) {
    if (existing.status === 'accepted') throw new HttpError(409, 'You are already friends.');
    if (existing.requestedBy === user.id) return { relation: 'pending_out' };
    // They already asked you, so adding them accepts the request
    existing.status = 'accepted';
    save();
    return { relation: 'friends' };
  }

  db().friendships.push({
    id: newId(),
    a: user.id,
    b: target.id,
    status: 'pending',
    requestedBy: user.id,
    createdAt: new Date().toISOString(),
  });
  save();
  return { relation: 'pending_out' };
};

const respondRequest = async ({ user, body }) => {
  const otherId = requireString(body.userId, 'User');
  const f = findFriendship(user.id, otherId);
  if (!f || f.status !== 'pending' || f.requestedBy === user.id) {
    throw new HttpError(404, 'No friend request found.');
  }
  if (body.accept) {
    f.status = 'accepted';
  } else {
    db().friendships = db().friendships.filter((x) => x !== f);
  }
  save();
  return { relation: body.accept ? 'friends' : 'none' };
};

// Cancels an outgoing request, or removes a friend
const removeFriend = async ({ user, body }) => {
  const otherId = requireString(body.userId, 'User');
  db().friendships = db().friendships.filter((f) => !((f.a === user.id && f.b === otherId) || (f.a === otherId && f.b === user.id)));
  save();
  return { relation: 'none' };
};

// ---------- messages ----------

const getMessages = async ({ user, params }) => {
  if (!['friends', 'pending_in', 'pending_out'].includes(relation(user.id, params.userId))) {
    throw new HttpError(403, 'You can only open chats with friends or message requests.');
  }
  const messages = db()
    .messages.filter(
      (m) => (m.from === user.id && m.to === params.userId) || (m.from === params.userId && m.to === user.id)
    )
    .slice(-200);
  return { messages };
};

const sendMessage = async ({ user, body }) => {
  const to = requireString(body.to, 'Recipient');
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const image = typeof body.image === 'string' ? body.image : '';
  if (!text && !image) throw new HttpError(400, 'Write a message or attach a photo.');
  if (text.length > 2000) throw new HttpError(400, 'Message must be up to 2000 characters.');
  if (image && (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > 1_500_000)) {
    throw new HttpError(400, 'Photo must be a JPG, PNG, or WebP under about 1 MB.');
  }
  if (to === user.id) throw new HttpError(400, 'You cannot message yourself.');
  const rel = relation(user.id, to);
  if (rel === 'pending_in') throw new HttpError(403, 'Accept their friend request first, then you can chat.');
  if (rel === 'pending_out') throw new HttpError(403, 'Your message request is waiting. You can send more after they accept.');
  if (rel === 'none') {
    // A first message to someone you are not friends with is a message request
    db().friendships.push({ id: newId(), a: user.id, b: to, status: 'pending', requestedBy: user.id, createdAt: new Date().toISOString() });
  }
  const message = { id: newId(), from: user.id, to, text, image: image || undefined, createdAt: new Date().toISOString() };
  db().messages.push(message);
  save();
  return { message };
};

// ---------- study groups ----------

const groupView = (g, uid) => ({
  id: g.id,
  name: g.name,
  description: g.description,
  category: g.category,
  membersCount: g.members.length,
  joined: g.members.includes(uid),
  isOwner: g.createdBy === uid,
});

const findGroup = (id) => db().groups.find((g) => g.id === id);

const listGroups = async ({ user }) => ({ groups: db().groups.map((g) => groupView(g, user.id)) });

const createGroup = async ({ user, body }) => {
  const name = isNonEmptyString(body.name, 60) ? body.name.trim() : '';
  if (name.length < 3) throw new HttpError(400, 'Group name must be 3 to 60 characters.');
  const description = typeof body.description === 'string' ? body.description.trim().slice(0, 300) : '';
  const category = typeof body.category === 'string' && body.category.trim() ? body.category.trim().slice(0, 40) : 'Other';
  const group = {
    id: newId(),
    name,
    description,
    category,
    createdBy: user.id,
    members: [user.id],
    createdAt: new Date().toISOString(),
  };
  db().groups.push(group);
  save();
  return { group: groupView(group, user.id) };
};

const joinGroup = async ({ user, body }) => {
  const g = findGroup(requireString(body.groupId, 'Group'));
  if (!g) throw new HttpError(404, 'Group not found.');
  if (!g.members.includes(user.id)) g.members.push(user.id);
  save();
  return { group: groupView(g, user.id) };
};

const leaveGroup = async ({ user, body }) => {
  const g = findGroup(requireString(body.groupId, 'Group'));
  if (!g) throw new HttpError(404, 'Group not found.');
  g.members = g.members.filter((id) => id !== user.id);
  save();
  return { group: groupView(g, user.id) };
};

const deleteGroup = async ({ user, body }) => {
  const g = findGroup(requireString(body.groupId, 'Group'));
  if (!g) throw new HttpError(404, 'Group not found.');
  if (g.createdBy !== user.id) throw new HttpError(403, 'Only the group creator can delete this group.');
  db().groups = db().groups.filter((x) => x.id !== g.id);
  save();
  return { ok: true };
};

// ---------- notifications and read markers ----------

const ensureReadMaps = (u) => {
  u.readAt ??= {};
  u.groupReadAt ??= {};
  return u;
};

const notifications = async ({ user }) => {
  ensureReadMaps(user);
  const items = [];

  // Friend requests waiting for you
  for (const f of db().friendships) {
    if (f.status !== 'pending' || f.requestedBy === user.id) continue;
    if (f.a !== user.id && f.b !== user.id) continue;
    const other = userById(f.requestedBy);
    if (other) items.push({ type: 'request', id: other.id, from: publicProfile(other), createdAt: f.createdAt, unread: 1 });
  }

  // New direct messages, grouped by person
  const direct = db().messages.filter((m) => !m.groupId && m.to === user.id);
  const senders = [...new Set(direct.map((m) => m.from))];
  for (const fromId of senders) {
    const sender = userById(fromId);
    if (!sender) continue;
    const since = user.readAt[fromId] ?? '';
    const fresh = direct.filter((m) => m.from === fromId && m.createdAt > since);
    if (fresh.length === 0) continue;
    const last = fresh[fresh.length - 1];
    items.push({
      type: 'message',
      id: fromId,
      from: publicProfile(sender),
      text: last.text || 'Sent a photo',
      createdAt: last.createdAt,
      unread: fresh.length,
      request: relation(user.id, fromId) !== 'friends',
    });
  }

  // New group messages from groups you joined
  for (const g of db().groups) {
    if (!g.members.includes(user.id)) continue;
    const since = user.groupReadAt[g.id] ?? '';
    const fresh = db().messages.filter((m) => m.groupId === g.id && m.from !== user.id && m.createdAt > since);
    if (fresh.length === 0) continue;
    const last = fresh[fresh.length - 1];
    const sender = userById(last.from);
    items.push({
      type: 'group',
      id: g.id,
      name: g.name,
      from: sender ? publicProfile(sender) : null,
      text: last.text || 'Sent a photo',
      createdAt: last.createdAt,
      unread: fresh.length,
    });
  }

  items.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  const counts = {
    requests: items.filter((i) => i.type === 'request').length,
    messages: items.filter((i) => i.type === 'message').reduce((n, i) => n + i.unread, 0),
    groups: items.filter((i) => i.type === 'group').reduce((n, i) => n + i.unread, 0),
  };
  return { counts, items: items.slice(0, 50) };
};

// Marks a person's messages or a group's messages as read
const markRead = async ({ user, body }) => {
  ensureReadMaps(user);
  const now = new Date().toISOString();
  if (typeof body.userId === 'string') user.readAt[body.userId] = now;
  if (typeof body.groupId === 'string') user.groupReadAt[body.groupId] = now;
  save();
  return { ok: true };
};

// ---------- group chat ----------

const requireMember = (user, groupId) => {
  const g = findGroup(groupId);
  if (!g) throw new HttpError(404, 'Group not found.');
  if (!g.members.includes(user.id)) throw new HttpError(403, 'Join the group to see its chat.');
  return g;
};

const getGroupMessages = async ({ user, params }) => {
  requireMember(user, params.groupId);
  const messages = db()
    .messages.filter((m) => m.groupId === params.groupId)
    .slice(-200)
    .map((m) => ({ ...m, senderName: userById(m.from)?.name ?? 'Member' }));
  return { messages };
};

const sendGroupMessage = async ({ user, params, body }) => {
  requireMember(user, params.groupId);
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const image = typeof body.image === 'string' ? body.image : '';
  if (!text && !image) throw new HttpError(400, 'Write a message or attach a photo.');
  if (text.length > 2000) throw new HttpError(400, 'Message must be up to 2000 characters.');
  if (image && (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > 1_500_000)) {
    throw new HttpError(400, 'Photo must be a JPG, PNG, or WebP under about 1 MB.');
  }
  const message = {
    id: newId(),
    from: user.id,
    groupId: params.groupId,
    text,
    image: image || undefined,
    createdAt: new Date().toISOString(),
  };
  db().messages.push(message);
  save();
  return { message };
};

// ---------- My Day (stories, shown for 24 hours) ----------

const STORY_HOURS = 24;

const visibleStories = (uid) => {
  const cutoff = Date.now() - STORY_HOURS * 60 * 60 * 1000;
  const people = new Set([uid, ...friendIds(uid)]);
  return db().stories.filter((st) => people.has(st.userId) && new Date(st.createdAt).getTime() > cutoff);
};

const listStories = async ({ user }) => {
  const stories = visibleStories(user.id).sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));
  const byUser = new Map();
  for (const st of stories) {
    if (!byUser.has(st.userId)) {
      const author = userById(st.userId);
      if (!author) continue;
      byUser.set(st.userId, { user: publicProfile(author), mine: st.userId === user.id, items: [] });
    }
    byUser.get(st.userId).items.push({ id: st.id, image: st.image, text: st.text, createdAt: st.createdAt, mine: st.userId === user.id });
  }
  // Your own story first, then everyone else by newest
  const groups = [...byUser.values()].sort((a, b) => (b.mine ? 1 : 0) - (a.mine ? 1 : 0));
  return { stories: groups };
};

const createStory = async ({ user, body }) => {
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const image = typeof body.image === 'string' ? body.image : '';
  if (!text && !image) throw new HttpError(400, 'Add a photo or some text to your story.');
  if (text.length > 200) throw new HttpError(400, 'Story text must be up to 200 characters.');
  if (image && (!/^data:image\/(jpeg|png|webp);base64,/.test(image) || image.length > 1_500_000)) {
    throw new HttpError(400, 'Photo must be a JPG, PNG, or WebP under about 1 MB.');
  }
  const story = { id: newId(), userId: user.id, text, image: image || undefined, createdAt: new Date().toISOString() };
  db().stories.push(story);
  save();
  return { story };
};

const deleteStory = async ({ user, body }) => {
  const id = requireString(body.storyId, 'Story');
  const story = db().stories.find((st) => st.id === id);
  if (!story) throw new HttpError(404, 'Story not found.');
  if (story.userId !== user.id) throw new HttpError(403, 'You can only delete your own story.');
  db().stories = db().stories.filter((st) => st.id !== id);
  save();
  return { ok: true };
};

export const socialRoutes = [
  { method: 'POST', path: '/api/auth/signup', fn: signup },
  { method: 'POST', path: '/api/auth/login', fn: login },
  { method: 'POST', path: '/api/auth/logout', auth: true, fn: logout },
  { method: 'GET', path: '/api/me', auth: true, fn: getMe },
  { method: 'PATCH', path: '/api/me', auth: true, fn: updateMe },
  { method: 'POST', path: '/api/me/ai-key', auth: true, fn: saveAiKey },
  { method: 'POST', path: '/api/me/ai-key/delete', auth: true, fn: removeAiKey },
  { method: 'GET', path: '/api/users', auth: true, fn: searchUsers },
  { method: 'GET', path: '/api/suggestions', auth: true, fn: suggestions },
  { method: 'GET', path: '/api/friends', auth: true, fn: listFriends },
  { method: 'POST', path: '/api/friends/request', auth: true, fn: sendRequest },
  { method: 'POST', path: '/api/friends/respond', auth: true, fn: respondRequest },
  { method: 'POST', path: '/api/friends/remove', auth: true, fn: removeFriend },
  { method: 'GET', path: '/api/groups', auth: true, fn: listGroups },
  { method: 'POST', path: '/api/groups', auth: true, fn: createGroup },
  { method: 'POST', path: '/api/groups/join', auth: true, fn: joinGroup },
  { method: 'POST', path: '/api/groups/leave', auth: true, fn: leaveGroup },
  { method: 'POST', path: '/api/groups/delete', auth: true, fn: deleteGroup },
  { method: 'GET', path: '/api/notifications', auth: true, fn: notifications },
  { method: 'POST', path: '/api/notifications/read', auth: true, fn: markRead },
  { method: 'GET', path: '/api/stories', auth: true, fn: listStories },
  { method: 'POST', path: '/api/stories', auth: true, fn: createStory },
  { method: 'POST', path: '/api/stories/delete', auth: true, fn: deleteStory },
  { method: 'GET', path: '/api/groups/:groupId/messages', auth: true, fn: getGroupMessages },
  { method: 'POST', path: '/api/groups/:groupId/messages', auth: true, fn: sendGroupMessage },
  { method: 'GET', path: '/api/messages/:userId', auth: true, fn: getMessages },
  { method: 'POST', path: '/api/messages', auth: true, fn: sendMessage },
];
