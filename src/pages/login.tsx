/**
 * 로그인 페이지
 */

import React, { useState } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { validateUsername, validatePassword } from '@/lib/validation';
import ProtectedRoute from '@/components/ProtectedRoute';

// ============================================================================
// Types
// ============================================================================

interface LoginErrors {
  id?: string;
  password?: string;
  general?: string;
}

// ============================================================================
// Component
// ============================================================================

const Login: React.FC = () => {
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginErrors>({});
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();

  /**
   * 입력 필드 에러 제거
   */
  const clearFieldError = (field: keyof LoginErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  /**
   * 폼 제출 처리
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    // 검증
    const idValidation = validateUsername(id);
    const passwordValidation = validatePassword(password);

    if (!idValidation.isValid || !passwordValidation.isValid) {
      setErrors({
        id: idValidation.error,
        password: passwordValidation.error,
      });
      return;
    }

    setLoading(true);
    try {
      await login(id, password);
      // ProtectedRoute가 자동으로 리다이렉트 처리
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '로그인에 실패했습니다. 사용자명과 비밀번호를 확인해주세요.';
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute requireAuth={false}>
      <div className="min-h-screen bg-gray-50">
        <div className="flex items-center justify-center min-h-[calc(100vh-56px)] px-4 pt-20">
        <div className="w-full max-w-sm">
          <div className="bg-white border border-gray-300 rounded-sm p-8 mb-4">
            <h1 className="text-4xl font-light text-center mb-8 tracking-tight">
              Instagram
            </h1>
            
            {errors.general && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-600 text-center">{errors.general}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Username"
                  value={id}
                  onChange={(e) => {
                    setId(e.target.value);
                    if (errors.id) setErrors((prev) => ({ ...prev, id: undefined }));
                  }}
                  className={cn(
                    'w-full px-3 py-2 bg-gray-50 border rounded-sm',
                    'text-sm focus:outline-none focus:border-gray-400 focus:bg-white',
                    'placeholder:text-gray-400',
                    errors.id ? 'border-red-500' : 'border-gray-300'
                  )}
                />
                {errors.id && (
                  <p className="mt-1 text-xs text-red-600">{errors.id}</p>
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
              
              <button
                type="submit"
                disabled={loading || !id || !password}
                className={cn(
                  'w-full py-2 rounded-md text-sm font-semibold',
                  'bg-blue-500 text-white hover:bg-blue-600',
                  'disabled:bg-blue-300 disabled:cursor-not-allowed',
                  'transition-colors',
                  loading && 'opacity-75'
                )}
              >
                {loading ? 'Logging in...' : 'Log in'}
              </button>
            </form>
            
            <div className="mt-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-sm font-semibold text-gray-500 uppercase">or</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>
          </div>
          
          <div className="bg-white border border-gray-300 rounded-sm p-6 text-center">
            <p className="text-sm">
              Don't have an account?{' '}
              <Link href="/signup" className="text-blue-500 font-semibold hover:text-blue-600">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
    </ProtectedRoute>
  );
};

export default Login;
