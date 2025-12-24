/**
 * 회원가입 페이지
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import {
  validateUsername,
  validatePassword,
  validateNickname,
  validatePasswordConfirm,
} from '@/lib/validation';
import { uploadProfileImage } from '@/lib/storage';
import ProtectedRoute from '@/components/ProtectedRoute';
import type { SignupRequest } from '@/types/api';

// ============================================================================
// Types
// ============================================================================

interface SignupErrors {
  username?: string;
  nickname?: string;
  password?: string;
  passwordConfirm?: string;
  profileImage?: string;
  general?: string;
}

// ============================================================================
// Component
// ============================================================================

const Signup: React.FC = () => {
  const [username, setUsername] = useState('');
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errors, setErrors] = useState<SignupErrors>({});
  const [loading, setLoading] = useState(false);
  const { signup: signupAuth } = useAuth();

  /**
   * 입력 필드 에러 제거
   */
  const clearFieldError = (field: keyof SignupErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  /**
   * 프로필 이미지 변경 처리
   */
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (file) {
      // 파일 타입 검증
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({
          ...prev,
          profileImage: '이미지 파일만 업로드 가능합니다.',
        }));
        return;
      }
      // 파일 크기 검증 (최대 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          profileImage: '파일 크기는 5MB 이하여야 합니다.',
        }));
        return;
      }
      setProfileImage(file);
      clearFieldError('profileImage');
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      setProfileImage(null);
      setImagePreview(null);
    }
  };

  /**
   * 폼 제출 처리
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // 검증
    const usernameValidation = validateUsername(username);
    const nicknameValidation = validateNickname(nickname);
    const passwordValidation = validatePassword(password);
    const passwordConfirmValidation = validatePasswordConfirm(password, passwordConfirm);

    if (
      !usernameValidation.isValid ||
      !nicknameValidation.isValid ||
      !passwordValidation.isValid ||
      !passwordConfirmValidation.isValid
    ) {
      setErrors({
        username: usernameValidation.error,
        nickname: nicknameValidation.error,
        password: passwordValidation.error,
        passwordConfirm: passwordConfirmValidation.error,
      });
      return;
    }

    setLoading(true);
    try {
      let profileUrl: string | undefined;

      // 프로필 이미지가 있으면 먼저 Supabase에 업로드
      if (profileImage) {
        const uploadResult = await uploadProfileImage(profileImage, username);
        profileUrl = uploadResult.url;
      }

      const signupData: SignupRequest = {
        id: username,
        nickname,
        password,
        profile_url: profileUrl,
      };

      await signupAuth(signupData);
      // ProtectedRoute가 자동으로 리다이렉트 처리
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '회원가입에 실패했습니다.';
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requireAuth={false}>
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-[calc(100vh-56px)] px-4 py-8 pt-20">
          <div className="w-full max-w-md">
            <div className="bg-white border border-gray-300 rounded-sm p-8 mb-4">
              <h1 className="text-4xl font-light text-center mb-8 tracking-tight">
                Instagram
              </h1>
              <p className="text-center text-gray-500 mb-6 text-sm">
                Sign up to see photos and videos from your friends.
              </p>

              {errors.general && (
                <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600 text-center">{errors.general}</p>
                </div>
              )}
              
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Profile Image Upload */}
                <div className="flex justify-center mb-4">
                  <label className="cursor-pointer">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-0.5">
                      <div className="w-full h-full rounded-full bg-white p-0.5">
                        {imagePreview ? (
                          <img
                            src={imagePreview}
                            alt="Profile preview"
                            className="w-full h-full rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full rounded-full bg-gray-100 flex items-center justify-center">
                            <span className="text-2xl">📷</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                </div>
                {errors.profileImage && (
                  <p className="text-xs text-red-600 text-center -mt-2 mb-2">{errors.profileImage}</p>
                )}
                
                <div>
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      clearFieldError('username');
                    }}
                    className={cn(
                      'w-full px-3 py-2 bg-gray-50 border rounded-sm',
                      'text-sm focus:outline-none focus:border-gray-400 focus:bg-white',
                      'placeholder:text-gray-400',
                      errors.username ? 'border-red-500' : 'border-gray-300'
                    )}
                  />
                  {errors.username && (
                    <p className="mt-1 text-xs text-red-600">{errors.username}</p>
                  )}
                </div>
                
                <div>
                  <input
                    type="text"
                    placeholder="Nickname"
                    value={nickname}
                    onChange={(e) => {
                      setNickname(e.target.value);
                      clearFieldError('nickname');
                    }}
                    className={cn(
                      'w-full px-3 py-2 bg-gray-50 border rounded-sm',
                      'text-sm focus:outline-none focus:border-gray-400 focus:bg-white',
                      'placeholder:text-gray-400',
                      errors.nickname ? 'border-red-500' : 'border-gray-300'
                    )}
                  />
                  {errors.nickname && (
                    <p className="mt-1 text-xs text-red-600">{errors.nickname}</p>
                  )}
                </div>
                
                <div>
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      clearFieldError('password');
                    }}
                    className={cn(
                      'w-full px-3 py-2 bg-gray-50 border rounded-sm',
                      'text-sm focus:outline-none focus:border-gray-400 focus:bg-white',
                      'placeholder:text-gray-400',
                      errors.password ? 'border-red-500' : 'border-gray-300'
                    )}
                  />
                  {errors.password && (
                    <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                  )}
                </div>
                
                <div>
                  <input
                    type="password"
                    placeholder="Confirm Password"
                    value={passwordConfirm}
                    onChange={(e) => {
                      setPasswordConfirm(e.target.value);
                      clearFieldError('passwordConfirm');
                    }}
                    className={cn(
                      'w-full px-3 py-2 bg-gray-50 border rounded-sm',
                      'text-sm focus:outline-none focus:border-gray-400 focus:bg-white',
                      'placeholder:text-gray-400',
                      errors.passwordConfirm ? 'border-red-500' : 'border-gray-300'
                    )}
                  />
                  {errors.passwordConfirm && (
                    <p className="mt-1 text-xs text-red-600">{errors.passwordConfirm}</p>
                  )}
                </div>
                
                <button
                  type="submit"
                  disabled={loading || !username || !nickname || !password || !passwordConfirm}
                  className={cn(
                    'w-full py-2 rounded-md text-sm font-semibold',
                    'bg-blue-500 text-white hover:bg-blue-600',
                    'disabled:bg-blue-300 disabled:cursor-not-allowed',
                    'transition-colors mt-2',
                    loading && 'opacity-75'
                  )}
                >
                  {loading ? 'Signing up...' : 'Sign up'}
                </button>
              </form>
            </div>
            
            <div className="bg-white border border-gray-300 rounded-sm p-6 text-center">
              <p className="text-sm">
                Have an account?{' '}
                <Link href="/login" className="text-blue-500 font-semibold hover:text-blue-600">
                  Log in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default Signup;