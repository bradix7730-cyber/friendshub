// Albums (with sharing), photo files, and feed posts.
import { db, save, newId, saveBlob, loadBlob, deleteBlob } from './store.mjs';
import { HttpError, isNonEmptyString } from './lib.mjs';

const IMAGE = /^data:image\/(jpeg|png|webp);base64,/;
const MAX_IMAGE = 1_500_000;
const VISIBILITY = ['private', 'friends', 'group', 'people'];

const userById = (id) => db().users.find((u) => u.id === id);
const brief = (u) => (u ? { id: u.id, name: u.name, handle: u.handle, avatar: u.avatar } : null);
const friendIds = (uid) =>
  db()
    .friendships.filter((f) => f.status === 'accepted' && (f.a === uid || f.b === uid))
    .map((f) => (f.a === uid ? f.b : f.a));
const isMember = (uid, groupId) => {
  const g = db().groups.find((x) => x.id === groupId);
  return Boolean(g && g.members.includes(uid));
};

// Who may open an album
const canSeeAlbum = (album, uid) => {
  if (album.ownerId === uid) return true;
  if (album.visibility === 'friends') return friendIds(album.ownerId).includes(uid);
  if (album.visibility === 'group') return isMember(uid, album.groupId);
  if (album.visibility === 'people') return album.sharedWith.includes(uid);
  return false;
};

// Who may open a photo: a post photo follows the post author's friends, an album photo follows the album
const canSeePhoto = (photo, uid) => {
  if (photo.ownerId === uid) return true;
  if (!photo.albumId) return friendIds(photo.ownerId).includes(uid);
  const album = db().albums.find((a) => a.id === photo.albumId);
  return Boolean(album && canSeeAlbum(album, uid));
};

const parseImage = (value) => {
  if (typeof value !== 'string' || !IMAGE.test(value)) throw new HttpError(400, 'Send a JPG, PNG, or WebP photo.');
  if (value.length > MAX_IMAGE) throw new HttpError(400, 'The photo is too large. Try a smaller picture.');
  return value;
};

const storePhoto = async ({ ownerId, albumId, image, caption }) => {
  const photo = { id: newId(), ownerId, albumId, caption, createdAt: new Date().toISOString() };
  await saveBlob(photo.id, image);
  db().photos.push(photo);
  return photo;
};

const removePhoto = async (photo) => {
  await deleteBlob(photo.id);
  db().photos = db().photos.filter((x) => x.id !== photo.id);
};

// Checks a sharing choice and returns it in a clean form
const shareChoice = (body, uid) => {
  const visibility = VISIBILITY.includes(body.visibility) ? body.visibility : 'private';
  let groupId = null;
  let sharedWith = [];
  if (visibility === 'group') {
    groupId = typeof body.groupId === 'string' ? body.groupId : '';
    if (!isMember(uid, groupId)) throw new HttpError(400, 'Choose a group you are a member of.');
  }
  if (visibility === 'people') {
    const ids = Array.isArray(body.sharedWith) ? body.sharedWith.filter((x) => typeof x === 'string').slice(0, 50) : [];
    const friends = new Set(friendIds(uid));
    sharedWith = ids.filter((id) => friends.has(id));
    if (sharedWith.length === 0) throw new HttpError(400, 'Pick at least one friend to share with.');
  }
  return { visibility, groupId, sharedWith };
};

const albumView = (a, uid) => ({
  id: a.id,
  title: a.title,
  visibility: a.visibility,
  groupId: a.groupId,
  sharedWith: a.sharedWith,
  owner: brief(userById(a.ownerId)),
  mine: a.ownerId === uid,
  photoCount: db().photos.filter((p) => p.albumId === a.id).length,
});

// ---------- albums ----------

const listAlbums = async ({ user }) => ({
  albums: db().albums.filter((a) => canSeeAlbum(a, user.id)).map((a) => albumView(a, user.id)),
});

const createAlbum = async ({ user, body }) => {
  const title = isNonEmptyString(body.title, 60) ? body.title.trim() : '';
  if (title.length < 2) throw new HttpError(400, 'Album name must be 2 to 60 characters.');
  const choice = shareChoice(body, user.id);
  const album = { id: newId(), ownerId: user.id, title, ...choice, createdAt: new Date().toISOString() };
  db().albums.push(album);
  save();
  return { album: albumView(album, user.id) };
};

const findAlbum = (id) => db().albums.find((a) => a.id === id);

const updateAlbum = async ({ user, body }) => {
  const album = findAlbum(body.albumId);
  if (!album) throw new HttpError(404, 'Album not found.');
  if (album.ownerId !== user.id) throw new HttpError(403, 'Only the owner can change this album.');
  if (typeof body.title === 'string' && body.title.trim().length >= 2) album.title = body.title.trim().slice(0, 60);
  if (body.visibility !== undefined) Object.assign(album, shareChoice(body, user.id));
  save();
  return { album: albumView(album, user.id) };
};

const deleteAlbum = async ({ user, body }) => {
  const album = findAlbum(body.albumId);
  if (!album) throw new HttpError(404, 'Album not found.');
  if (album.ownerId !== user.id) throw new HttpError(403, 'Only the owner can delete this album.');
  for (const photo of db().photos.filter((p) => p.albumId === album.id)) await removePhoto(photo);
  db().albums = db().albums.filter((a) => a.id !== album.id);
  save();
  return { ok: true };
};

const getAlbum = async ({ user, params }) => {
  const album = findAlbum(params.albumId);
  if (!album || !canSeeAlbum(album, user.id)) throw new HttpError(404, 'Album not found.');
  const photos = db()
    .photos.filter((p) => p.albumId === album.id)
    .map((p) => ({ id: p.id, caption: p.caption, createdAt: p.createdAt }));
  return { album: albumView(album, user.id), photos };
};

const addAlbumPhoto = async ({ user, params, body }) => {
  const album = findAlbum(params.albumId);
  if (!album) throw new HttpError(404, 'Album not found.');
  if (album.ownerId !== user.id) throw new HttpError(403, 'Only the owner can add photos to this album.');
  const image = parseImage(body.image);
  const caption = typeof body.caption === 'string' ? body.caption.trim().slice(0, 200) : '';
  const photo = await storePhoto({ ownerId: user.id, albumId: album.id, image, caption });
  save();
  return { photo: { id: photo.id, caption: photo.caption, createdAt: photo.createdAt } };
};

const deletePhoto = async ({ user, body }) => {
  const photo = db().photos.find((p) => p.id === body.photoId);
  if (!photo) throw new HttpError(404, 'Photo not found.');
  if (photo.ownerId !== user.id) throw new HttpError(403, 'You can only delete your own photos.');
  await removePhoto(photo);
  save();
  return { ok: true };
};

// Returns the image file (data URL) if the user may see it
const getPhoto = async ({ user, params }) => {
  const photo = db().photos.find((p) => p.id === params.photoId);
  if (!photo || !canSeePhoto(photo, user.id)) throw new HttpError(404, 'Photo not found.');
  const image = await loadBlob(photo.id);
  if (!image) throw new HttpError(404, 'Photo not found.');
  return { image };
};

// ---------- feed posts ----------

const postView = (post, uid) => {
  const photo = post.photoId ? db().photos.find((p) => p.id === post.photoId) : null;
  return {
    id: post.id,
    author: brief(userById(post.authorId)),
    content: post.content,
    photoId: photo ? photo.id : null,
    createdAt: post.createdAt,
    mine: post.authorId === uid,
  };
};

const listPosts = async ({ user }) => {
  const visible = new Set([user.id, ...friendIds(user.id)]);
  const posts = db()
    .posts.filter((p) => visible.has(p.authorId))
    .slice(-50)
    .reverse()
    .map((p) => postView(p, user.id));
  return { posts };
};

const createPost = async ({ user, body }) => {
  const content = typeof body.content === 'string' ? body.content.trim() : '';
  const hasPhoto = typeof body.photo === 'string' && body.photo.length > 0;
  if (!content && !hasPhoto) throw new HttpError(400, 'Write something or attach a photo.');
  if (content.length > 2000) throw new HttpError(400, 'Post must be up to 2000 characters.');
  let photoId = null;
  if (hasPhoto) {
    const photo = await storePhoto({ ownerId: user.id, albumId: null, image: parseImage(body.photo), caption: '' });
    photoId = photo.id;
  }
  const post = { id: newId(), authorId: user.id, content, photoId, createdAt: new Date().toISOString() };
  db().posts.push(post);
  save();
  return { post: postView(post, user.id) };
};

const deletePost = async ({ user, body }) => {
  const post = db().posts.find((p) => p.id === body.postId);
  if (!post) throw new HttpError(404, 'Post not found.');
  if (post.authorId !== user.id) throw new HttpError(403, 'You can only delete your own posts.');
  if (post.photoId) {
    const photo = db().photos.find((p) => p.id === post.photoId);
    if (photo) await removePhoto(photo);
  }
  db().posts = db().posts.filter((p) => p.id !== post.id);
  save();
  return { ok: true };
};

export const mediaRoutes = [
  { method: 'GET', path: '/api/albums', auth: true, fn: listAlbums },
  { method: 'POST', path: '/api/albums', auth: true, fn: createAlbum },
  { method: 'POST', path: '/api/albums/update', auth: true, fn: updateAlbum },
  { method: 'POST', path: '/api/albums/delete', auth: true, fn: deleteAlbum },
  { method: 'GET', path: '/api/albums/:albumId', auth: true, fn: getAlbum },
  { method: 'POST', path: '/api/albums/:albumId/photos', auth: true, fn: addAlbumPhoto },
  { method: 'POST', path: '/api/photos/delete', auth: true, fn: deletePhoto },
  { method: 'GET', path: '/api/photos/:photoId', auth: true, fn: getPhoto },
  { method: 'GET', path: '/api/posts', auth: true, fn: listPosts },
  { method: 'POST', path: '/api/posts', auth: true, fn: createPost },
  { method: 'POST', path: '/api/posts/delete', auth: true, fn: deletePost },
];
