import React, { useState } from 'react';
import { Heart, MessageCircle, Share2, MoreHorizontal, Users, Check, Send } from 'lucide-react';
import { Post } from '../types';

interface FeedPostProps {
  post: Post;
  currentUserName: string;
  currentUserAvatar: string;
}

export const FeedPost: React.FC<FeedPostProps> = ({
  post,
  currentUserName,
  currentUserAvatar,
}) => {
  const [likes, setLikes] = useState(post.likes);
  const [userLiked, setUserLiked] = useState(post.userLiked);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState(post.comments || []);
  const [commentInput, setCommentInput] = useState('');
  const [votedOption, setVotedOption] = useState<number | undefined>(post.poll?.userVoted);
  const [pollOptions, setPollOptions] = useState(post.poll?.options || []);
  const [totalVotes, setTotalVotes] = useState(post.poll?.totalVotes || 0);
  const [shareToast, setShareToast] = useState(false);

  const handleLike = () => {
    if (userLiked) {
      setLikes(likes - 1);
      setUserLiked(false);
    } else {
      setLikes(likes + 1);
      setUserLiked(true);
    }
  };

  const handleVote = (optId: number) => {
    if (votedOption) return; // one vote
    setVotedOption(optId);
    setTotalVotes(totalVotes + 1);
    setPollOptions(
      pollOptions.map((opt) => (opt.id === optId ? { ...opt, votes: opt.votes + 1 } : opt))
    );
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment = {
      id: `c-${Date.now()}`,
      author: currentUserName,
      avatar: currentUserAvatar,
      timeAgo: 'Just now',
      text: commentInput.trim(),
    };

    setComments([...comments, newComment]);
    setCommentInput('');
  };

  const handleShare = () => {
    setShareToast(true);
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setTimeout(() => setShareToast(false), 2500);
  };

  return (
    <article className="bg-white rounded-2xl p-4 shadow-xs border border-slate-200/70 mb-4 transition-all">
      {/* Header: Author info + timestamp */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-100"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <h4 className="text-sm font-bold text-slate-900 hover:text-purple-600 cursor-pointer">
                {post.author.name}
              </h4>
              {post.author.role && (
                <span className="hidden sm:inline-block text-[11px] font-medium text-slate-400">
                  • {post.author.role}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span>{post.timeAgo}</span>
              <span>•</span>
              <Users className="w-3 h-3 text-slate-400" />
            </div>
          </div>
        </div>

        <button className="text-slate-400 hover:text-slate-600 p-1.5 rounded-full hover:bg-slate-100 transition-colors">
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>

      {/* Post Text Content */}
      <p className="text-sm text-slate-800 leading-relaxed mb-3 font-normal whitespace-pre-line">
        {post.content}
      </p>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="text-xs font-semibold text-purple-700 bg-purple-50/80 hover:bg-purple-100 px-2.5 py-0.5 rounded-full cursor-pointer transition-colors"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Post Image with #StudyGroup pill tag */}
      {post.image && (
        <div className="relative rounded-xl overflow-hidden mb-3 border border-slate-100 bg-slate-50">
          <img
            src={post.image}
            alt="Post attachment"
            className="w-full max-h-96 object-cover hover:scale-[1.01] transition-transform duration-300"
          />
          <div className="absolute bottom-3 right-3">
            <span className="text-[11px] font-bold text-white bg-slate-900/80 backdrop-blur-md px-2.5 py-1 rounded-full shadow-xs">
              #StudyGroup
            </span>
          </div>
        </div>
      )}

      {/* Interactive Poll if present */}
      {post.poll && (
        <div className="my-3 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80">
          <p className="text-xs font-bold text-slate-800 mb-2.5">{post.poll.question}</p>
          <div className="space-y-2">
            {pollOptions.map((opt) => {
              const percentage =
                totalVotes > 0 ? Math.round((opt.votes / totalVotes) * 100) : 0;
              const isSelected = votedOption === opt.id;

              return (
                <button
                  key={opt.id}
                  onClick={() => handleVote(opt.id)}
                  disabled={votedOption !== undefined}
                  className={`w-full relative overflow-hidden text-left p-2.5 rounded-lg border text-xs font-medium transition-all ${
                    isSelected
                      ? 'border-purple-500 bg-purple-50/50 text-purple-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {/* Progress bar background */}
                  {votedOption !== undefined && (
                    <div
                      className="absolute left-0 top-0 bottom-0 bg-purple-100/60 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      {isSelected && <Check className="w-3.5 h-3.5 text-purple-600 shrink-0" />}
                      <span>{opt.text}</span>
                    </span>
                    {votedOption !== undefined && (
                      <span className="font-bold text-slate-500 text-[11px]">
                        {percentage}% ({opt.votes})
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-400 mt-2">
            {totalVotes} {totalVotes === 1 ? 'vote' : 'votes'} • {votedOption ? 'You voted' : 'Click an option to vote'}
          </p>
        </div>
      )}

      {/* Stats Counter Row */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2 pb-1 border-t border-slate-100">
        <div className="flex items-center gap-1 text-slate-600">
          <span className="flex items-center justify-center w-4 h-4 rounded-full bg-red-100 text-red-500 text-[10px]">
            ❤️
          </span>
          <span className="font-semibold">{likes}</span>
        </div>

        <div className="flex items-center gap-3 text-slate-400 text-[11px]">
          <span
            onClick={() => setShowComments(!showComments)}
            className="hover:underline cursor-pointer"
          >
            {comments.length} comments
          </span>
          <span>•</span>
          <span>{post.sharesCount ?? 0} shares</span>
        </div>
      </div>

      {/* Action Buttons: Like, Comment, Share */}
      <div className="flex items-center justify-around pt-2 border-t border-slate-100 text-xs font-semibold text-slate-600">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 py-1.5 px-3 rounded-lg transition-colors cursor-pointer ${
            userLiked
              ? 'text-red-500 bg-red-50'
              : 'hover:bg-slate-100 hover:text-red-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${userLiked ? 'fill-red-500' : ''}`} />
          <span>Like</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <MessageCircle className="w-4 h-4 text-slate-500" />
          <span>Comment</span>
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1.5 py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer relative"
        >
          <Share2 className="w-4 h-4 text-slate-500" />
          <span>Share</span>
          {shareToast && (
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-0.5 px-2 rounded shadow-xs whitespace-nowrap">
              Link copied!
            </span>
          )}
        </button>
      </div>

      {/* Comments Expansion */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5">
          {/* Add comment box */}
          <form onSubmit={handleAddComment} className="flex gap-2">
            <img
              src={currentUserAvatar}
              alt={currentUserName}
              className="w-7 h-7 rounded-full object-cover shrink-0"
            />
            <div className="flex-1 relative">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Write a supportive comment..."
                className="w-full text-xs pl-3 pr-8 py-1.5 bg-slate-50 rounded-xl border border-slate-200 focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-purple-600 disabled:opacity-30"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>

          {/* Comment list */}
          <div className="space-y-2 max-h-60 overflow-y-auto pt-1">
            {comments.map((c) => (
              <div key={c.id} className="flex gap-2 text-xs">
                <img
                  src={c.avatar}
                  alt={c.author}
                  className="w-6 h-6 rounded-full object-cover shrink-0 mt-0.5"
                />
                <div className="flex-1 bg-slate-50 rounded-xl px-3 py-2 border border-slate-100">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{c.author}</span>
                    <span className="text-[10px] text-slate-400">{c.timeAgo}</span>
                  </div>
                  <p className="text-slate-700 mt-0.5">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </article>
  );
};
