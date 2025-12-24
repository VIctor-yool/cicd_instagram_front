import React, { useState, useRef } from 'react';
import { Settings, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { userAPI } from '@/lib/api';
import { uploadProfileImage } from '@/lib/storage';
import { cn } from '@/lib/utils';

interface ProfileHeaderProps {
  username: string;
  nickname: string;
  profileImage?: string;
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
  bio?: string;
  isOwnProfile?: boolean;
  onUpdate?: () => void;
}

const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  username,
  nickname: initialNickname,
  profileImage: initialProfileImage,
  postsCount = 0,
  followersCount = 0,
  followingCount = 0,
  bio: initialBio,
  isOwnProfile = false,
  onUpdate,
}) => {
  const { user, refreshUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [nickname, setNickname] = useState(initialNickname);
  const [bio, setBio] = useState(initialBio || '');
  const [profileImage, setProfileImage] = useState(initialProfileImage);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageClick = () => {
    if (isOwnProfile && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('이미지 파일만 업로드 가능합니다.');
        return;
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('파일 크기는 5MB 이하여야 합니다.');
        return;
      }
      setNewImageFile(file);
      setError(null);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const updateData: { nickname?: string; bio?: string; profile_url?: string } = {};
      
      // 프로필 이미지 업로드
      if (newImageFile) {
        const uploadResult = await uploadProfileImage(newImageFile, user.id);
        updateData.profile_url = uploadResult.url;
      }
      
      // 닉네임과 바이오 업데이트
      updateData.nickname = nickname;
      if (bio) {
        updateData.bio = bio;
      }

      await userAPI.updateProfile(updateData);
      await refreshUser();
      
      if (onUpdate) {
        onUpdate();
      }
      
      setIsEditing(false);
      setNewImageFile(null);
      setImagePreview(null);
    } catch (err: any) {
      const errorMessage = err.response?.data?.message || err.message || '프로필 업데이트에 실패했습니다.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setNickname(initialNickname);
    setBio(initialBio || '');
    setProfileImage(initialProfileImage);
    setNewImageFile(null);
    setImagePreview(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8 md:gap-16">
        {/* Profile Image */}
        <div className="flex-shrink-0 flex justify-center md:justify-start">
          <div
            className={cn(
              'w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-0.5',
              isOwnProfile && isEditing && 'cursor-pointer hover:opacity-80 transition-opacity'
            )}
            onClick={isEditing ? handleImageClick : undefined}
          >
            <div className="w-full h-full rounded-full bg-white p-0.5">
              <img
                src={imagePreview || profileImage || '/default-avatar.png'}
                alt={nickname}
                className="w-full h-full rounded-full object-cover"
              />
            </div>
          </div>
          {isOwnProfile && isEditing && (
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
          )}
        </div>

        {/* Profile Info */}
        <div className="flex-1">
          <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
            {isEditing ? (
              <div className="flex-1">
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-2xl md:text-3xl font-light focus:outline-none focus:border-gray-400"
                  placeholder="Nickname"
                />
              </div>
            ) : (
              <h1 className="text-2xl md:text-3xl font-light">{username}</h1>
            )}
            
            {isOwnProfile ? (
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <button
                      onClick={handleSave}
                      disabled={loading}
                      className={cn(
                        'px-4 py-1.5 border border-gray-300 rounded-md text-sm font-semibold',
                        'hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed',
                        'flex items-center gap-2'
                      )}
                    >
                      {loading ? 'Saving...' : (
                        <>
                          <Save className="w-4 h-4" />
                          Save
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      disabled={loading}
                      className="px-4 py-1.5 border border-gray-300 rounded-md text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
                    >
                      <X className="w-4 h-4" />
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-4 py-1.5 border border-gray-300 rounded-md text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit profile
                    </button>
                    <button className="p-1.5 border border-gray-300 rounded-md hover:bg-gray-50">
                      <Settings className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <button className="px-4 py-1.5 bg-blue-500 text-white rounded-md text-sm font-semibold hover:bg-blue-600">
                  Follow
                </button>
                <button className="px-4 py-1.5 border border-gray-300 rounded-md text-sm font-semibold hover:bg-gray-50">
                  Message
                </button>
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="flex gap-6 md:gap-8 mb-4">
            <div>
              <span className="font-semibold">{postsCount}</span>
              <span className="ml-1 text-gray-600">posts</span>
            </div>
            <div>
              <span className="font-semibold">{followersCount.toLocaleString()}</span>
              <span className="ml-1 text-gray-600">followers</span>
            </div>
            <div>
              <span className="font-semibold">{followingCount.toLocaleString()}</span>
              <span className="ml-1 text-gray-600">following</span>
            </div>
          </div>

          {/* Bio */}
          <div>
            {isEditing ? (
              <textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Bio"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:border-gray-400 resize-none"
                maxLength={150}
              />
            ) : (
              <>
                <span className="font-semibold">{nickname}</span>
                {bio && <p className="mt-1">{bio}</p>}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileHeader;
