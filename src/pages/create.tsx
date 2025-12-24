/**
 * 게시글 작성 페이지
 */

import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { X, Upload, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { postAPI, getErrorMessage } from '@/lib/api';
import { uploadPostImage } from '@/lib/storage';
import { cn } from '@/lib/utils';
import ProtectedRoute from '@/components/ProtectedRoute';

// ============================================================================
// Constants
// ============================================================================

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_CAPTION_LENGTH = 2200;

// ============================================================================
// Component
// ============================================================================

const CreatePost: React.FC = () => {
  const { user } = useAuth();
  const router = useRouter();
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [caption, setCaption] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * 이미지 파일 검증 및 미리보기 설정
   */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    // 파일 타입 검증
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 업로드 가능합니다.');
      return;
    }

    // 파일 크기 검증
    if (file.size > MAX_IMAGE_SIZE) {
      setError('파일 크기는 10MB 이하여야 합니다.');
      return;
    }

    setImage(file);
    setError(null);

    // 미리보기 생성
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  /**
   * 이미지 제거
   */
  const handleRemoveImage = () => {
    setImage(null);
    setImagePreview(null);
  };

  /**
   * 게시글 업로드
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!image) {
      setError('이미지를 선택해주세요.');
      return;
    }

    if (!user) {
      setError('로그인이 필요합니다.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // 1. Supabase Storage에 이미지 업로드
      const uploadResult = await uploadPostImage(image, user.id);

      // 2. 백엔드 API로 게시글 생성
      await postAPI.createPost({
        imageUrl: uploadResult.url,
        caption: caption || undefined,
      });

      // 성공 시 홈으로 이동
      router.push('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-white border border-gray-300 rounded-sm">
          <div className="border-b border-gray-300 px-4 py-3 flex items-center justify-between">
            <h1 className="text-xl font-semibold">Create new post</h1>
            <button
              onClick={() => router.back()}
              className="hover:opacity-50 transition-opacity"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Image Upload Area */}
            <div className="mb-6">
              {imagePreview ? (
                <div className="relative w-full aspect-square max-w-md mx-auto bg-gray-100 rounded-lg overflow-hidden">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-2 right-2 p-2 bg-black bg-opacity-50 rounded-full text-white hover:bg-opacity-70 transition-opacity"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-10 h-10 mb-3 text-gray-400" />
                    <p className="mb-2 text-sm text-gray-500">
                      <span className="font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, GIF up to 10MB</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>

            {/* Caption Input */}
            <div className="mb-6">
              <textarea
                placeholder="Write a caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={4}
                className={cn(
                  'w-full px-4 py-3 border border-gray-300 rounded-md',
                  'text-sm focus:outline-none focus:border-gray-400',
                  'resize-none placeholder:text-gray-400'
                )}
                maxLength={MAX_CAPTION_LENGTH}
              />
              <div className="mt-1 text-right text-xs text-gray-400">
                {caption.length}/2,200
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !image}
              className={cn(
                'w-full py-2.5 rounded-md text-sm font-semibold',
                'bg-blue-500 text-white hover:bg-blue-600',
                'disabled:bg-blue-300 disabled:cursor-not-allowed',
                'transition-colors flex items-center justify-center gap-2'
              )}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                'Share'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
    </ProtectedRoute>
  );
};

export default CreatePost;

