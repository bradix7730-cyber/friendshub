import React, { useEffect, useState } from 'react';
import { AuthScreen } from './components/AuthScreen';
import { api, getToken, setToken, ApiError, photoUrl } from './utils/api';
import { AlbumsView } from './components/AlbumsView';
import { 
  Users, 
  GraduationCap, 
  Sparkles, 
  Rocket, 
  Smartphone
} from 'lucide-react';
import { 
  currentUser as initialUser,
  initialStudyResources,
  initialChatMessages, 
  initialAssignments,
  } from './data/mockData';
import { UserProfile, Post, SuggestedFriend, StudyGroup, StudyResource, Assignment } from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { GreetingBanner } from './components/GreetingBanner';
import { WeatherUpdate } from './components/WeatherUpdate';
import { PostCreator } from './components/PostCreator';
import { FeaturedAITools } from './components/FeaturedAITools';
import { FeedPost } from './components/FeedPost';
import { RightSidebar } from './components/RightSidebar';
import { BottomToolsBanner } from './components/BottomToolsBanner';
import { AIAssistantDrawer } from './components/AIAssistantDrawer';
import { ProfileSongCard } from './components/ProfileSongCard';
import { GlobalSongPlayer } from './components/GlobalSongPlayer';
import { PhoneMockupModal } from './components/PhoneMockupModal';
import { AIToolsModal } from './components/AIToolsModal';
import { AssignmentsView } from './components/AssignmentsView';
import { StudyResourcesView } from './components/StudyResourcesView';
import { ProfileView } from './components/ProfileView';
import { FriendsView } from './components/FriendsView';
import { GroupsView } from './components/GroupsView';
import { MessagesView } from './components/MessagesView';
import { MyDay } from './components/MyDay';
import { MessengerShell } from './components/MessengerShell';
import { SettingsView } from './components/SettingsView';

// Set VITE_APP_MODE=messenger when building the StudyHub Chat app. Same server and accounts as friendsHub.
const MESSENGER_ONLY = (import.meta as any).env?.VITE_APP_MODE === 'messenger';

function FriendsHubApp() {
  const [user, setUser] = useState<UserProfile>(initialUser);
  const [posts, setPosts] = useState<Post[]>([]);
  const [suggestedFriends, setSuggestedFriends] = useState<SuggestedFriend[]>([]);
  const [studyGroups, setStudyGroups] = useState<StudyGroup[]>([]);
  const [studyResources] = useState<StudyResource[]>(initialStudyResources);
  const [assignments, setAssignments] = useState<Assignment[]>(initialAssignments);
  
  // Navigation & Modal state
  const [activeTab, setActiveTab] = useState<string>('home');
  const [searchQuery, setSearchQuery] = useState<string>('');
  // Closed by default: the open drawer covered the right sidebar on wide screens
  const [isAIAssistantOpen, setIsAIAssistantOpen] = useState<boolean>(false);
  const [isPhoneMockupOpen, setIsPhoneMockupOpen] = useState<boolean>(false);
  const [isAIToolsModalOpen, setIsAIToolsModalOpen] = useState<boolean>(false);
  const [aiToolsModalTab, setAiToolsModalTab] = useState<'chat' | 'summarize' | 'quiz' | 'search' | 'document'>('summarize');
  const [selectedResourceForPreview, setSelectedResourceForPreview] = useState<StudyResource | null>(null);

  // True on wide screens, where the right sidebar is visible
  const [isWide, setIsWide] = useState<boolean>(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1280px)').matches
  );
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1280px)');
    const onChange = (e: MediaQueryListEvent) => setIsWide(e.matches);
    // Older Android WebViews only support addListener
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const [session, setSession] = useState<'checking' | 'out' | 'in'>('checking');

  // Puts a server user into state. Post and group counts are local, so they start at 0.
  const applyUser = (u: UserProfile) => setUser((prev) => ({ ...prev, ...u, groupsCount: 0, postsCount: 0 }));

  // Loads friends, suggestions, and study groups from the server
  const loadSocial = async () => {
    const GROUP_COLORS = [
      'from-purple-500 to-indigo-600',
      'from-pink-500 to-rose-600',
      'from-amber-500 to-orange-600',
      'from-emerald-500 to-teal-600',
      'from-blue-500 to-cyan-600',
    ];
    try {
      const [friendsData, suggestData, groupsData] = await Promise.all([
        api<{ friends: unknown[] }>('GET', '/api/friends'),
        api<{
          people: { id: string; name: string; major: string; university: string; avatar: string; mutualCount: number }[];
        }>('GET', '/api/suggestions'),
        api<{
          groups: { id: string; name: string; description: string; category: string; membersCount: number; joined: boolean; isOwner: boolean }[];
        }>('GET', '/api/groups'),
      ]);
      setUser((prev) => ({
        ...prev,
        friendsCount: friendsData.friends.length,
        groupsCount: groupsData.groups.filter((g) => g.joined).length,
      }));
      setSuggestedFriends(
        suggestData.people.map((p) => ({
          id: p.id,
          name: p.name,
          major: p.major || p.university || 'Student',
          avatar: p.avatar,
          mutualCount: p.mutualCount,
          status: 'none' as const,
        }))
      );
      setStudyGroups(
        groupsData.groups.map((g, i) => ({
          id: g.id,
          name: g.name,
          description: g.description,
          category: g.category,
          membersCount: `${g.membersCount} member${g.membersCount === 1 ? '' : 's'}`,
          joined: g.joined,
          isOwner: g.isOwner,
          iconBg: GROUP_COLORS[i % GROUP_COLORS.length],
        }))
      );
    } catch {
      // Keep what is already on screen if the server cannot be reached
    }
    await loadPosts();
  };

  // Restores the login if this browser already has a saved token
  useEffect(() => {
    if (!getToken()) {
      setSession('out');
      return;
    }
    api<{ user: UserProfile }>('GET', '/api/me')
      .then((data) => {
        applyUser(data.user);
        setSession('in');
        loadSocial();
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 401) setToken(null);
        setSession('out');
      });
    // Runs once on startup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Saves profile changes on the server, then updates the screen
  const saveProfile = async (patch: Record<string, string>) => {
    try {
      const data = await api<{ user: UserProfile }>('PATCH', '/api/me', patch);
      setUser((prev) => ({ ...prev, ...data.user }));
    } catch (err) {
      console.error('Could not save profile:', err);
    }
  };

  const handleLogout = async () => {
    try {
      await api('POST', '/api/auth/logout');
    } catch {
      // Logging out on this device still works if the server is unreachable
    }
    setToken(null);
    setSuggestedFriends([]);
    setSession('out');
  };

  // Friend toggle handler: sends a request, or cancels it or removes a friend
  const handleToggleFriend = async (id: string) => {
    const target = suggestedFriends.find((f) => f.id === id);
    if (!target) return;
    try {
      if (target.status === 'none') {
        await api('POST', '/api/friends/request', { userId: id });
      } else {
        await api('POST', '/api/friends/remove', { userId: id });
      }
    } catch (err) {
      console.error('Friend action failed:', err);
    }
    await loadSocial();
  };

  // Join or leave a study group (saved on the server)
  const handleToggleGroup = async (id: string) => {
    const target = studyGroups.find((g) => g.id === id);
    if (!target) return;
    await api('POST', target.joined ? '/api/groups/leave' : '/api/groups/join', { groupId: id });
    await loadSocial();
  };

  const handleCreateGroup = async (input: { name: string; category: string; description: string }) => {
    await api('POST', '/api/groups', input);
    await loadSocial();
  };

  const handleDeleteGroup = async (id: string) => {
    await api('POST', '/api/groups/delete', { groupId: id });
    await loadSocial();
  };

  // Add post handler
  // Posts are saved on the server, so the feed is the same for everyone who should see it
  const timeAgoText = (iso: string) => {
    const mins = Math.max(1, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
    if (mins < 60) return `${mins}m ago`;
    if (mins < 1440) return `${Math.round(mins / 60)}h ago`;
    return `${Math.round(mins / 1440)}d ago`;
  };

  const loadPosts = async () => {
    try {
      const d = await api<{
        posts: { id: string; author: { id: string; name: string; handle: string; avatar: string } | null; content: string; photoId: string | null; createdAt: string }[];
      }>('GET', '/api/posts');
      setPosts(
        d.posts.map((p) => ({
          id: p.id,
          author: { id: p.author?.id ?? '', name: p.author?.name ?? 'Friend', handle: p.author?.handle ?? '', avatar: p.author?.avatar ?? '', role: '' },
          timeAgo: timeAgoText(p.createdAt),
          content: p.content,
          tags: [],
          image: p.photoId ? photoUrl(p.photoId) : undefined,
          likes: 0,
          commentsCount: 0,
          userLiked: false,
          sharesCount: 0,
          comments: [],
        }))
      );
    } catch {
      // Keep the feed on screen if the server cannot be reached
    }
  };

  const handleAddPost = async (newPost: Post) => {
    try {
      await api('POST', '/api/posts', { content: newPost.content, photo: newPost.image });
      await loadPosts();
    } catch (err) {
      console.error('Could not post:', err);
    }
    setUser((u) => ({ ...u, postsCount: u.postsCount + 1 }));
  };

  // Assignment handlers
  const handleAddAssignment = (newAssignment: Assignment) => {
    setAssignments((prev) => [newAssignment, ...prev]);
  };

  const handleToggleAssignmentStatus = (id: string) => {
    setAssignments((prev) =>
      prev.map((a) => {
        if (a.id === id) {
          return {
            ...a,
            status: a.status === 'completed' ? 'pending' : 'completed',
          };
        }
        return a;
      })
    );
  };

  const handleDeleteAssignment = (id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id));
  };

  // Quick feature selectors from 4 bottom cards
  const handleSelectBottomFeature = (feature: 'assistant' | 'search' | 'assignments' | 'document') => {
    if (feature === 'assistant') {
      setIsAIAssistantOpen(true);
    } else if (feature === 'search') {
      setAiToolsModalTab('search');
      setIsAIToolsModalOpen(true);
    } else if (feature === 'assignments') {
      setActiveTab('assignments');
    } else if (feature === 'document') {
      setAiToolsModalTab('summarize');
      setIsAIToolsModalOpen(true);
    }
  };

  // Quick tool selector from center feed
  const handleSelectFeaturedTool = (tool: 'chat' | 'summarize' | 'quiz' | 'search') => {
    if (tool === 'chat') {
      setIsAIAssistantOpen(true);
    } else {
      setAiToolsModalTab(tool);
      setIsAIToolsModalOpen(true);
    }
  };

  // Filter posts based on search query
  const displayedPosts = searchQuery.trim()
    ? posts.filter(
        (p) =>
          p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.author.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tags?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : posts;

  if (session === 'checking') {
    return <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">Loading friendsHub…</div>;
  }
  if (session === 'out') {
    return (
      <AuthScreen
        onAuthed={(u) => {
          applyUser(u);
          setSession('in');
          loadSocial();
        }}
      />
    );
  }

  if (MESSENGER_ONLY) {
    return <MessengerShell user={user} onLogout={handleLogout} />;
  }

  return (
    <div className="min-h-screen bg-[#f3f4f8] text-slate-800 flex flex-col font-sans selection:bg-purple-200">
      <GlobalSongPlayer song={user.profileSong} userName={user.name} />
      
      {/* Top Banner Tagline & Pillars matching top header of screenshot */}
      <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-indigo-950 text-white py-2 px-4 select-none">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-2 text-xs">
          
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-pink-400">friendsHub</span>
            <span className="hidden sm:inline text-slate-400">•</span>
            <span className="font-medium text-slate-200 text-[11px] sm:text-xs">
              More than just a social network... Your AI-powered student workspace!
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 text-[11px] font-semibold text-purple-100">
            <div 
              onClick={() => setActiveTab('friends')}
              className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
            >
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span>Make Friends</span>
            </div>

            <div 
              onClick={() => setActiveTab('resources')}
              className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Access Study Resources</span>
            </div>

            <div 
              onClick={() => {
                setAiToolsModalTab('summarize');
                setIsAIToolsModalOpen(true);
              }}
              className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Use AI Tools</span>
            </div>

            <div 
              onClick={() => setActiveTab('assignments')}
              className="flex items-center gap-1.5 hover:text-white cursor-pointer transition-colors"
            >
              <Rocket className="w-3.5 h-3.5 text-pink-400" />
              <span>Achieve Your Goals</span>
            </div>
          </div>

        </div>
      </div>

      {/* Main Sticky Navbar */}
      <Navbar
        user={user}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenMobileMockup={() => setIsPhoneMockupOpen(true)}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
        onNavigate={(tab) => {
          if (tab === 'ai-tools') {
            setIsAIToolsModalOpen(true);
          } else {
            setActiveTab(tab);
          }
        }}
        activeTab={activeTab}
      />

      {/* Main Workspace 3-Column Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-5">
        <div className="flex gap-6 items-start">
          
          {/* Left Sidebar */}
          <div className="hidden md:block">
            <Sidebar
              activeTab={activeTab}
              onNavigate={(tab) => {
                if (tab === 'ai-tools') {
                  setIsAIToolsModalOpen(true);
                } else {
                  setActiveTab(tab);
                }
              }}
              onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
            />
          </div>

          {/* Center Content Column */}
          <section className="flex-1 min-w-0 max-w-2xl lg:max-w-3xl">
            
            {/* VIEW 1: HOME FEED */}
            {activeTab === 'home' && (
              <div>
                {/* Twilight Greeting Banner */}
                <GreetingBanner userName={user.name} />

                {/* Weather update */}
                {!isWide && <WeatherUpdate />}

                {/* Create Post Card */}
                <MyDay user={user} />
                <PostCreator user={user} onAddPost={handleAddPost} />

                {/* Featured AI Tools Cards */}
                <FeaturedAITools onSelectTool={handleSelectFeaturedTool} />

                {/* Feed Posts */}
                <div className="space-y-4">
                  {displayedPosts.length > 0 ? (
                    displayedPosts.map((post) => (
                      <FeedPost
                        key={post.id}
                        post={post}
                        currentUserName={user.name}
                        currentUserAvatar={user.avatar}
                      />
                    ))
                  ) : (
                    <div className="bg-white rounded-2xl p-8 text-center text-slate-500 text-xs border border-slate-200">
                      No posts found matching "{searchQuery}".
                    </div>
                  )}
                </div>

                {/* Bottom Showcase: 4 AI-Powered Student Tools */}
                <BottomToolsBanner onSelectFeature={handleSelectBottomFeature} />
              </div>
            )}

            {/* VIEW 2: PROFILE */}
            {activeTab === 'profile' && (
              <ProfileView
                user={user}
                posts={posts}
                onUpdateProfileSong={(url) => saveProfile({ profileSong: url ?? '' })}
                onUpdateProfile={(patch) => saveProfile(patch)}
                onUpdateBio={(newBio: string) => saveProfile({ bio: newBio })}
              />
            )}

            {/* VIEW 3: FRIENDS */}
            {activeTab === 'friends' && (
              <FriendsView onChanged={loadSocial} />
            )}

            {/* VIEW 4: GROUPS */}
            {activeTab === 'groups' && (
              <GroupsView
                groups={studyGroups}
                onToggleGroup={handleToggleGroup}
                onCreateGroup={handleCreateGroup}
                onDeleteGroup={handleDeleteGroup}
              />
            )}

            {/* VIEW 5: MESSAGES */}
            {activeTab === 'messages' && (
              <MessagesView currentUser={user} />
            )}

            {/* VIEW 6: ASSIGNMENTS */}
            {activeTab === 'assignments' && (
              <AssignmentsView
                assignments={assignments}
                onAddAssignment={handleAddAssignment}
                onToggleStatus={handleToggleAssignmentStatus}
                onDeleteAssignment={handleDeleteAssignment}
              />
            )}

            {/* VIEW 7: STUDY RESOURCES */}
            {activeTab === 'albums' && <AlbumsView user={user} />}
            {activeTab === 'resources' && (
              <StudyResourcesView
                resources={studyResources}
                initialPreview={selectedResourceForPreview}
                onPreviewConsumed={() => setSelectedResourceForPreview(null)}
              />
            )}

            {/* VIEW 8: SEARCH */}
            {activeTab === 'search' && (
              <div className="bg-white rounded-3xl p-6 shadow-xs border border-slate-200 mb-6">
                <h3 className="text-base font-bold text-slate-900 mb-2">Search Workspace</h3>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search across posts, notes, groups, and friends..."
                  className="w-full text-xs p-3 rounded-xl border border-slate-200 mb-4 focus:outline-none focus:border-purple-500"
                />
                <div className="space-y-4">
                  {displayedPosts.map((post) => (
                    <FeedPost
                      key={post.id}
                      post={post}
                      currentUserName={user.name}
                      currentUserAvatar={user.avatar}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 9: SETTINGS */}
            {activeTab === 'settings' && <SettingsView />}

          </section>

          {/* Right Sidebar Column */}
          <div className="hidden xl:block">
            {isWide && (
              <div className="pt-4 w-72 lg:w-80">
                <WeatherUpdate />
              </div>
            )}
            <RightSidebar
              suggestedFriends={suggestedFriends}
              studyGroups={studyGroups}
              trendingResources={studyResources}
              onToggleFriend={handleToggleFriend}
              onToggleGroup={handleToggleGroup}
              onViewResource={(res) => {
                setSelectedResourceForPreview(res);
                setActiveTab('resources');
              }}
              onNavigate={setActiveTab}
            />

            {/* Profile song card: plays the song set on My Profile */}
            <div className="mt-4 w-72 lg:w-80">
              <ProfileSongCard
                song={user.profileSong}
                userName={user.name}
                onOpenProfile={() => setActiveTab('profile')}
              />
            </div>
          </div>

        </div>
      </main>

      {/* AI Assistant Drawer (Matching right side of reference screenshot) */}
      <AIAssistantDrawer
        isOpen={isAIAssistantOpen}
        onClose={() => setIsAIAssistantOpen(false)}
        initialMessages={initialChatMessages}
      />

      {/* Phone Mockup Modal (Matching left phone in reference screenshot) */}
      <PhoneMockupModal
        isOpen={isPhoneMockupOpen}
        onClose={() => setIsPhoneMockupOpen(false)}
        user={user}
        onUpdateBio={(newBio: string) => saveProfile({ bio: newBio })}
        onOpenAIAssistant={() => setIsAIAssistantOpen(true)}
      />

      {/* Dedicated AI Tools Hub Modal */}
      <AIToolsModal
        isOpen={isAIToolsModalOpen}
        onClose={() => setIsAIToolsModalOpen(false)}
        initialTab={aiToolsModalTab}
      />

      {/* Mobile Floating Triggers */}
      <div className="md:hidden fixed bottom-4 left-4 z-30 flex items-center gap-2">
        <button
          onClick={() => setIsPhoneMockupOpen(true)}
          className="p-3 bg-slate-900 text-white rounded-full shadow-lg flex items-center justify-center cursor-pointer"
          title="Open Mobile Mockup"
        >
          <Smartphone className="w-5 h-5 text-purple-300" />
        </button>
        <button
          onClick={() => setIsAIAssistantOpen(true)}
          className="px-3.5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-full shadow-lg flex items-center gap-1.5 text-xs font-bold cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>AI Chat</span>
        </button>
      </div>

    </div>
  );
}

// Shows the real error message on screen instead of a blank page
class ErrorScreen extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('friendsHub crashed:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-5">
        <div className="max-w-sm w-full bg-white rounded-2xl p-5 shadow-sm border border-rose-200">
          <h1 className="text-base font-bold text-slate-900">Something went wrong</h1>
          <p className="text-xs text-slate-600 mt-2">Send this message to the developer:</p>
          <pre className="mt-2 text-[11px] text-rose-700 bg-rose-50 rounded-lg p-2 whitespace-pre-wrap break-words">
            {String(this.state.error.message || this.state.error)}
          </pre>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 w-full py-2 rounded-xl text-xs font-bold text-white bg-purple-600"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }
}

export default function App() {
  return (
    <ErrorScreen>
      <FriendsHubApp />
    </ErrorScreen>
  );
}
