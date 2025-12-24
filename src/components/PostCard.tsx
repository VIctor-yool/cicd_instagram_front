import React from 'react';
import { Heart, MessageCircle, Share2, Bookmark, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

const formatTimestamp = (timestamp: string): string => {
  if (!timestamp) return '';
  
  try {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'JUST NOW';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} ${minutes === 1 ? 'MINUTE' : 'MINUTES'} AGO`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} ${hours === 1 ? 'HOUR' : 'HOURS'} AGO`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} ${days === 1 ? 'DAY' : 'DAYS'} AGO`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase();
    }
  } catch {
    return timestamp.toUpperCase();
  }
};

interface PostCardProps {
  username: string;
  profileImage?: string;
  imageUrl: string;
  caption?: string;
  likes?: number;
  comments?: number;
  timestamp?: string;
}

const PostCard: React.FC<PostCardProps> = ({
  username,
  profileImage,
  imageUrl,
  caption,
  likes = 0,
  comments = 0,
  timestamp,
}) => {
  return (
    <div className="bg-white border border-gray-300 rounded-sm mb-4">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-0.5">
            <div className="w-full h-full rounded-full bg-white p-0.5">
              <img
                src={profileImage || '/default-avatar.png'}
                alt={username}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
          <span className="font-semibold text-sm">{username}</span>
        </div>
        <MoreHorizontal className="w-5 h-5 cursor-pointer" />
      </div>

      {/* Image */}
      <div className="w-full aspect-square bg-gray-100">
        <img
          src={imageUrl}
          alt={caption || 'Post'}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Actions */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-4">
            <Heart className="w-6 h-6 cursor-pointer hover:opacity-50 transition-opacity" />
            <MessageCircle className="w-6 h-6 cursor-pointer hover:opacity-50 transition-opacity" />
            <Share2 className="w-6 h-6 cursor-pointer hover:opacity-50 transition-opacity" />
          </div>
          <Bookmark className="w-6 h-6 cursor-pointer hover:opacity-50 transition-opacity" />
        </div>

        {/* Likes */}
        <div className="mb-1">
          <span className="font-semibold text-sm">{likes.toLocaleString()} likes</span>
        </div>

        {/* Caption */}
        {caption && (
          <div className="mb-1">
            <span className="font-semibold text-sm mr-2">{username}</span>
            <span className="text-sm">{caption}</span>
          </div>
        )}

        {/* Comments */}
        {comments > 0 && (
          <button className="text-gray-500 text-sm mb-1 hover:text-gray-700">
            View all {comments} comments
          </button>
        )}

        {/* Timestamp */}
        {timestamp && (
          <div className="text-gray-400 text-xs mt-2 uppercase">
            {formatTimestamp(timestamp)}
          </div>
        )}
      </div>
    </div>
  );
};

export default PostCard;

