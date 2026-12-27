// Shared types for friendsHub. Inferred from mockData.ts and the components that consume them.

export interface UserProfile {
  id: string;
  name: string;
  handle: string;
  major: string;
  year: string;
  university: string;
  bio: string;
  avatar: string;
  banner: string;
  friendsCount: number;
  postsCount: number;
  groupsCount: number;
  status: 'studying' | 'online' | 'busy';
  // Spotify or YouTube link shown as the profile player
  profileSong?: string;
  nowPlaying?: {
    title: string;
    artist: string;
    albumArt: string;
  };
}

export interface PostAuthor {
  id: string;
  name: string;
  handle?: string;
  avatar: string;
  role?: string;
}

export interface PostComment {
  id: string;
  author: string;
  avatar: string;
  timeAgo: string;
  text: string;
}

export interface PollOption {
  id: number;
  text: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  userVoted?: number;
  totalVotes: number;
}

export interface Post {
  id: string;
  author: PostAuthor;
  timeAgo: string;
  content: string;
  tags?: string[];
  image?: string;
  likes: number;
  commentsCount: number;
  userLiked: boolean;
  sharesCount?: number;
  comments?: PostComment[];
  poll?: Poll;
}

export interface SuggestedFriend {
  id: string;
  name: string;
  major: string;
  avatar: string;
  mutualCount: number;
  status: 'none' | 'pending' | 'friends';
}

export interface StudyGroup {
  id: string;
  name: string;
  membersCount: string;
  category: string;
  iconBg: string;
  joined: boolean;
  isOwner?: boolean;
  description: string;
}

export interface StudyResource {
  id: string;
  title: string;
  type: string;
  uploadedAgo: string;
  author: string;
  fileSize: string;
  downloads: number;
  category: string;
  previewContent?: string;
}

export interface Assignment {
  id: string;
  title: string;
  course: string;
  dueDate: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'high' | 'medium' | 'low';
}

export interface ComparisonTable {
  title: string;
  col1Title: string;
  col1Items: string[];
  col2Title: string;
  col2Items: string[];
  conclusion?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  comparisonTable?: ComparisonTable;
}

export interface AudioTrack {
  id: string;
  title: string;
  artist: string;
  category: string;
  cover: string;
}
