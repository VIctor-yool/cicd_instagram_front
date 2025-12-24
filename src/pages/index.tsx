/**
 * 홈 페이지 (피드)
 */

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { postAPI, getErrorMessage, isApiError } from '@/lib/api';
import PostCard from '@/components/PostCard';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { Post } from '@/types/api';

// ============================================================================
// Component
// ============================================================================

/**
 * API 응답을 Post 타입으로 변환
 */
const mapApiPostToPost = (apiPost: any): Post => ({
  id: apiPost.id,
  username: apiPost.username || apiPost.user?.username || apiPost.user?.nickname || 'unknown',
  profileImage: apiPost.profileImage || apiPost.user?.profileImage || apiPost.user?.profile_url,
  imageUrl: apiPost.imageUrl || apiPost.image_url || '',
  caption: apiPost.caption || '',
  likes: apiPost.likes || apiPost.likesCount || apiPost.likeCount || 0,
  comments: apiPost.comments || apiPost.commentsCount || apiPost.commentCount || 0,
  timestamp: apiPost.timestamp || apiPost.created_at || apiPost.createdAt || '',
});

const Home: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * 피드 데이터 로드
   */
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchFeed = async () => {
      try {
        setLoading(true);
        setError(null);
        const feedData = await postAPI.getFeed();
        setPosts(Array.isArray(feedData) ? feedData.map(mapApiPostToPost) : []);
      } catch (err) {
        // 404나 빈 피드는 에러가 아닐 수 있음
        if (isApiError(err) && (err.response?.status === 404 || err.response?.status === 204)) {
          setPosts([]);
        } else {
          setError(getErrorMessage(err));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchFeed();
  }, [isAuthenticated]);

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-gray-500">Loading...</div>
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
            >
              Retry
            </button>
          </div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-2xl mx-auto px-4 py-8">
          {posts.length > 0 ? (
            <div className="space-y-4">
              {posts.map((post) => (
                <PostCard
                  key={post.id}
                  username={post.username}
                  profileImage={post.profileImage}
                  imageUrl={post.imageUrl}
                  caption={post.caption}
                  likes={post.likes}
                  comments={post.comments}
                  timestamp={post.timestamp}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-gray-500">
              <p>No posts to show. Follow users to see their posts!</p>
            </div>
          )}
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Home;
