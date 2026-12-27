// Turns a Spotify or YouTube link into an embeddable player URL.
// The song itself is played by Spotify or YouTube, so the app never hosts the audio.

export interface SongEmbed {
  provider: 'spotify' | 'youtube';
  embedUrl: string;
  height: number;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;

const youtubeEmbed = (id: string): SongEmbed => ({
  provider: 'youtube',
  embedUrl: `https://www.youtube.com/embed/${id}`,
  height: 200,
});

export const parseSongUrl = (raw: string): SongEmbed | null => {
  const input = raw.trim();
  if (!input) return null;

  let url: URL;
  try {
    url = new URL(input);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, '');

  if (host === 'open.spotify.com') {
    // Accepts /track/ID, /album/ID, /playlist/ID, and locale prefixes like /intl-fil/track/ID
    const match = url.pathname.match(/^\/(?:intl-[a-z]+\/)?(track|album|playlist)\/([A-Za-z0-9]+)/);
    if (!match) return null;
    return {
      provider: 'spotify',
      embedUrl: `https://open.spotify.com/embed/${match[1]}/${match[2]}`,
      height: match[1] === 'track' ? 152 : 352,
    };
  }

  if (host === 'youtu.be') {
    const id = url.pathname.slice(1).split('/')[0];
    return YOUTUBE_ID.test(id) ? youtubeEmbed(id) : null;
  }

  if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
    let id: string | null = null;
    if (url.pathname === '/watch') {
      id = url.searchParams.get('v');
    } else {
      const match = url.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]{11})/);
      id = match ? match[1] : null;
    }
    return id && YOUTUBE_ID.test(id) ? youtubeEmbed(id) : null;
  }

  return null;
};
