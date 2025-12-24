/**
 * 프로필 페이지
 */

import React, { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import { userAPI, postAPI, getErrorMessage } from '@/lib/api';
import ProfileHeader from '@/components/ProfileHeader';
import ImageGrid from '@/components/ImageGrid';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { PostImage, UserProfile } from '@/types/api';

// ============================================================================
// Types
// ============================================================================

interface ProfileData extends UserProfile {
  profileImage?: string;
  postsCount: number;
  followersCount: number;
  followingCount: number;
}

// ============================================================================
// Component
// ============================================================================

/**
 * API 응답을 ProfileData로 변환
 */
const mapApiProfileToProfileData = (profile: any): ProfileData => ({
  id: profile.id,
  username: profile.username || profile.id,
  nickname: profile.nickname,
  profile_url: profile.profile_url || null,
  profileImage: profile.profile_url || profile.profileImage,
  bio: profile.bio,
  postsCount: profile.postsCount || 0,
  followersCount: profile.followersCount || 0,
  followingCount: profile.followingCount || 0,
  created_at: profile.created_at,
});

/**
 * API 응답을 PostImage로 변환
 */
const mapApiPostToPostImage = (post: any): PostImage => ({
  id: post.id,
  imageUrl: post.imageUrl || post.image_url || '',
  thumbnailUrl: post.thumbnailUrl || post.thumbnail_url || post.imageUrl || post.image_url,
});

const Profile: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState<ProfileData | null>(null);
  const [posts, setPosts] = useState<PostImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { userId } = router.query;
  const [refreshKey, setRefreshKey] = useState(0);

  /**
   * 프로필 데이터 로드
   */
  const fetchProfile = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setLoading(true);
      setError(null);

      // 프로필 데이터 조회 (userId가 없으면 현재 사용자 프로필)
      const profile = await userAPI.getProfile(userId as string | undefined);
      const profileData = mapApiProfileToProfileData(profile);
      setProfileData(profileData);

      // 사용자 게시글 조회
      const userPosts = await postAPI.getUserPosts(profile.id);
      setPosts(Array.isArray(userPosts) ? userPosts.map(mapApiPostToPostImage) : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile, refreshKey]);

  /**
   * 프로필 업데이트 후 새로고침
   */
  const handleProfileUpdate = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={() => router.back()}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
          >
            Go back
          </button>
        </div>
      </div>
    );
  }

  if (!profileData) {
    return null;
  }

  const isOwnProfile = !userId || userId === user?.id;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-white">
        <ProfileHeader
          username={profileData.username || profileData.id}
          nickname={profileData.nickname}
          profileImage={profileData.profileImage}
          postsCount={profileData.postsCount}
          followersCount={profileData.followersCount}
          followingCount={profileData.followingCount}
          bio={profileData.bio}
          isOwnProfile={isOwnProfile}
          onUpdate={handleProfileUpdate}
        />
        
        {/* Tabs */}
        <div className="max-w-4xl mx-auto border-t border-gray-300">
          <div className="flex justify-center gap-16">
            <button className="py-4 border-t-2 border-black font-semibold text-xs uppercase tracking-wider">
              Posts
            </button>
            <button className="py-4 text-gray-400 text-xs uppercase tracking-wider hover:text-gray-600">
              Reels
            </button>
            <button className="py-4 text-gray-400 text-xs uppercase tracking-wider hover:text-gray-600">
              Tagged
            </button>
          </div>
        </div>

        {/* Image Grid */}
        {posts.length > 0 ? (
          <ImageGrid images={posts} columns={3} />
        ) : (
          <div className="max-w-4xl mx-auto px-4 py-16 text-center text-gray-500">
            <p>No posts yet</p>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
};

export default Profile;

