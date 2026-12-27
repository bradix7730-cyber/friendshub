import { UserProfile, Post, SuggestedFriend, StudyGroup, StudyResource, Assignment, ChatMessage, AudioTrack } from '../types';

export const currentUser: UserProfile = {
  id: 'user-alex',
  name: 'Alexandra Marie',
  handle: '@alexmari',
  major: 'Information Technology & Software Eng.',
  year: 'Junior Year • Class of 2027',
  university: 'University of Science & Tech',
  bio: 'Dream bigger, study harder, be kinder. Good vibes and great people! 💜',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
  banner: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=1200&auto=format&fit=crop&q=80',
  friendsCount: 245,
  postsCount: 12,
  groupsCount: 8,
  status: 'studying',
  nowPlaying: {
    title: 'Good Days',
    artist: 'SZA',
    albumArt: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=80',
  },
};

export const initialSuggestedFriends: SuggestedFriend[] = [
  {
    id: 'f-1',
    name: 'Angelica Santos',
    major: 'Computer Science',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
    mutualCount: 14,
    status: 'none',
  },
  {
    id: 'f-2',
    name: 'Rafael Cruz',
    major: 'Business Admin',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&auto=format&fit=crop&q=80',
    mutualCount: 8,
    status: 'none',
  },
  {
    id: 'f-3',
    name: 'Bianca Lopez',
    major: 'Information Technology',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
    mutualCount: 22,
    status: 'none',
  },
  {
    id: 'f-4',
    name: 'Mark Dela Cruz',
    major: 'Engineering',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&auto=format&fit=crop&q=80',
    mutualCount: 5,
    status: 'none',
  },
];

export const initialStudyGroups: StudyGroup[] = [
  {
    id: 'g-1',
    name: 'BSIT Students',
    membersCount: '2.4k members',
    category: 'Technology',
    iconBg: 'from-blue-600 to-indigo-700',
    joined: false,
    description: 'The official collective for BSIT majors. Study notes, exam reviewers, coding collabs, and project advice.',
  },
  {
    id: 'g-2',
    name: 'Computer Science',
    membersCount: '1.8k members',
    category: 'Software & Algorithms',
    iconBg: 'from-purple-600 to-indigo-800',
    joined: true,
    description: 'Algorithms, Data Structures, AI/ML, and system design discussions. Weekly peer study sessions.',
  },
  {
    id: 'g-3',
    name: 'Business Management',
    membersCount: '1.2k members',
    category: 'Economics & Strategy',
    iconBg: 'from-amber-600 to-orange-700',
    joined: false,
    description: 'Marketing strategies, financial forecasting, case study reviews, and startup brainstorms.',
  },
];

export const initialStudyResources: StudyResource[] = [
  {
    id: 'res-1',
    title: 'Calculus Notes (PDF)',
    type: 'PDF',
    uploadedAgo: 'Uploaded 2h ago',
    author: 'Prof. Miller / Math Club',
    fileSize: '4.2 MB',
    downloads: 1420,
    category: 'Mathematics',
    previewContent: `Calculus III: Multivariable Calculus Summary
1. Partial Derivatives & Gradient Vectors (∇f)
   - Definition: Direction of steepest ascent
   - Normal vectors to level surfaces
2. Double & Triple Integrals
   - Fubini's Theorem: Swapping order of integration
   - Jacobian transformation for polar/spherical coordinates
3. Vector Fields & Line Integrals
   - Conservative vector fields (curl F = 0)
   - Green's Theorem & Stokes' Theorem formulations`,
  },
  {
    id: 'res-2',
    title: 'Web Development Guide',
    type: 'GUIDE',
    uploadedAgo: 'Uploaded 5h ago',
    author: 'BSIT Web Guild',
    fileSize: '8.1 MB',
    downloads: 2150,
    category: 'Computer Science',
    previewContent: `Modern Web Development Master Guide (2026 Edition)
- Frontend: React 19, TypeScript, Tailwind CSS, State Management
- Architecture: Component lifecycle, SSR vs SPA, optimistic UI updates
- Performance: Tree-shaking, bundle splitting, Core Web Vitals
- Backend APIs: RESTful patterns, GraphQL query optimization, JWT security`,
  },
  {
    id: 'res-3',
    title: 'Data Structures & Algorithms Cheat Sheet',
    type: 'DOC',
    uploadedAgo: 'Uploaded 1d ago',
    author: 'CS Peer Tutors',
    fileSize: '3.5 MB',
    downloads: 3890,
    category: 'Computer Science',
    previewContent: `Big-O Complexities & Key Patterns:
- Array access: O(1), Search: O(N), Insert/Delete: O(N)
- Binary Search Tree: Avg O(log N), Worst O(N)
- Graph traversals: BFS (Queue) vs DFS (Stack/Recursion)
- Dynamic Programming: Memoization (top-down) vs Tabulation (bottom-up)`,
  },
];

export const initialPosts: Post[] = [
  {
    id: 'post-1',
    author: {
      id: 'user-daniel',
      name: 'Daniel Reyes',
      handle: '@danielreyes',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80',
      role: 'Computer Science • Senior',
    },
    timeAgo: '2h ago',
    content: 'Just finished my project proposal! 🎉 Thanks to everyone who gave feedback. Let\'s keep supporting each other!',
    tags: ['#StudyGroup', '#ProjectProposal', '#CSStudents'],
    image: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80',
    likes: 24,
    commentsCount: 6,
    userLiked: false,
    sharesCount: 3,
    comments: [
      {
        id: 'c-1',
        author: 'Bianca Lopez',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
        timeAgo: '1h ago',
        text: 'Congrats Daniel! The architecture diagram you presented was super clean! 👏',
      },
      {
        id: 'c-2',
        author: 'Angelica Santos',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&auto=format&fit=crop&q=80',
        timeAgo: '45m ago',
        text: 'Rooting for your team in the upcoming research showcase!',
      },
    ],
  },
  {
    id: 'post-2',
    author: {
      id: 'user-bianca',
      name: 'Bianca Lopez',
      handle: '@biancalopez',
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=200&auto=format&fit=crop&q=80',
      role: 'Information Technology',
    },
    timeAgo: '5h ago',
    content: 'Midterm review is happening tonight! Quick poll: which topic would you prefer our study group focus on first?',
    tags: ['#ExamPrep', '#StudySession'],
    likes: 42,
    commentsCount: 11,
    userLiked: true,
    sharesCount: 5,
    poll: {
      question: 'Which exam topic needs the most focus?',
      options: [
        { id: 1, text: 'React State & Hooks', votes: 34 },
        { id: 2, text: 'Database SQL Queries', votes: 28 },
        { id: 3, text: 'REST API Authentication', votes: 19 },
      ],
      userVoted: 1,
      totalVotes: 81,
    },
  },
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'user',
    timestamp: '10:14 AM',
    text: 'Explain the difference between react and react native in simple terms.',
  },
  {
    id: 'msg-2',
    sender: 'assistant',
    timestamp: '10:14 AM',
    text: "Sure! Here's a simple comparison:",
    comparisonTable: {
      title: 'React vs React Native',
      col1Title: 'React',
      col1Items: [
        'Used for web applications',
        'Runs in the browser',
        'Built with JavaScript',
        'Uses HTML, CSS, JS',
      ],
      col2Title: 'React Native',
      col2Items: [
        'Used for mobile apps',
        'Runs on real devices',
        'Uses JavaScript (same concepts as React)',
        'Builds native components (iOS & Android)',
      ],
      conclusion: 'In short: React is for websites, React Native is for mobile apps.',
    },
  },
];

export const initialAssignments: Assignment[] = [
  {
    id: 'asg-1',
    title: 'Calculus III Problem Set: Gradient Vectors',
    course: 'MATH 302',
    dueDate: 'Tomorrow, 11:59 PM',
    status: 'pending',
    priority: 'high',
  },
  {
    id: 'asg-2',
    title: 'Software Engineering Project Proposal Sprint 2',
    course: 'CS 401',
    dueDate: 'Oct 23, 5:00 PM',
    status: 'in_progress',
    priority: 'high',
  },
  {
    id: 'asg-3',
    title: 'Database Schema Design & Normalization',
    course: 'IT 210',
    dueDate: 'Oct 25, 11:59 PM',
    status: 'in_progress',
    priority: 'medium',
  },
  {
    id: 'asg-4',
    title: 'Ethics in Artificial Intelligence Essay',
    course: 'HUM 115',
    dueDate: 'Oct 29, 11:59 PM',
    status: 'completed',
    priority: 'low',
  },
];

export const audioTracks: AudioTrack[] = [
  {
    id: 'track-1',
    title: 'Chill Vibes',
    artist: 'lofi hip hop radio',
    category: 'Relax / Study',
    cover: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'track-2',
    title: 'Rainy Library Session',
    artist: 'Focus Beats Tokyo',
    category: 'Deep Concentration',
    cover: 'https://images.unsplash.com/photo-1518495973542-4542c06a5843?w=300&auto=format&fit=crop&q=80',
  },
  {
    id: 'track-3',
    title: 'Midnight Coffee & Coding',
    artist: 'Study With Me Beats',
    category: 'Late Night Flow',
    cover: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=300&auto=format&fit=crop&q=80',
  },
];
