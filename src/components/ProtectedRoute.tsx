/**
 * 보호된 라우트 컴포넌트
 * 
 * 인증이 필요한 페이지를 보호하고 자동 리다이렉트 처리
 */

import { useRouter } from 'next/router';
import { useEffect, ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';

// ============================================================================
// Types
// ============================================================================

interface ProtectedRouteProps {
  children: ReactNode;
  /** true면 로그인 필요, false면 비로그인만 접근 가능 (로그인 페이지용) */
  requireAuth?: boolean;
}

// ============================================================================
// Component
// ============================================================================

/**
 * 보호된 라우트 컴포넌트
 * 
 * @param children 렌더링할 자식 컴포넌트
 * @param requireAuth 인증 필요 여부 (기본값: true)
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requireAuth = true,
}) => {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // 로딩 중이면 대기
    if (loading) return;

    // 인증이 필요한 페이지인데 로그인 안 함
    if (requireAuth && !isAuthenticated) {
      router.push('/login');
      return;
    }

    // 비로그인 전용 페이지인데 로그인 함 (예: 로그인/회원가입 페이지)
    if (!requireAuth && isAuthenticated) {
      router.push('/');
      return;
    }
  }, [isAuthenticated, loading, requireAuth, router]);

  // 로딩 중이면 로딩 표시
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  // 인증이 필요한데 로그인 안 함 - 리다이렉트 중
  if (requireAuth && !isAuthenticated) {
    return null;
  }

  // 비로그인 전용인데 로그인 함 - 리다이렉트 중
  if (!requireAuth && isAuthenticated) {
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

