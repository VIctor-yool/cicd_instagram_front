/**
 * 인증 컨텍스트
 * 
 * 전역 인증 상태 관리 및 인증 관련 함수 제공
 */

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from 'react';
import { authAPI, userAPI, getErrorMessage, isApiError } from '@/lib/api';
import type { UserProfile, SignupRequest } from '@/types/api';

// ============================================================================
// Types
// ============================================================================

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (id: string, password: string) => Promise<void>;
  signup: (data: SignupRequest) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ============================================================================
// Context
// ============================================================================

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// ============================================================================
// AuthProvider Component
// ============================================================================

interface AuthProviderProps {
  children: ReactNode;
}

/**
 * 인증 Provider 컴포넌트
 * 앱 전체에서 인증 상태를 제공합니다.
 */
export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  /**
   * 사용자 정보 새로고침
   * 401 에러 시 사용자 상태를 null로 설정하여 ProtectedRoute가 리다이렉트 처리
   */
  const refreshUser = useCallback(async () => {
    try {
      const userData = await userAPI.getProfile();
      setUser(userData);
    } catch (error) {
      // 401 에러인 경우 인증 실패로 간주하고 사용자 상태 초기화
      if (isApiError(error) && error.response?.status === 401) {
        setUser(null);
      } else {
        console.error('Failed to fetch user:', error);
        setUser(null);
      }
    }
  }, []);

  /**
   * 초기 인증 상태 확인
   */
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const userData = await userAPI.getProfile();
        setUser(userData);
      } catch (error) {
        // 초기 로드 시 401 에러는 정상 (로그인 안 함)
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  /**
   * 로그인
   * @param id 사용자 ID
   * @param password 비밀번호
   * @throws Error 로그인 실패 시
   */
  const login = useCallback(async (id: string, password: string): Promise<void> => {
    try {
      await authAPI.login(id, password);
      await refreshUser();
      // ProtectedRoute가 자동으로 리다이렉트 처리
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      throw new Error(errorMessage);
    }
  }, [refreshUser]);

  /**
   * 회원가입
   * @param data 회원가입 데이터
   * @throws Error 회원가입 실패 시
   */
  const signup = useCallback(async (data: SignupRequest): Promise<void> => {
    try {
      await authAPI.signup(data);
      await refreshUser();
      // ProtectedRoute가 자동으로 리다이렉트 처리
    } catch (error) {
      const errorMessage = getErrorMessage(error);
      throw new Error(errorMessage);
    }
  }, [refreshUser]);

  /**
   * 로그아웃
   * 로그아웃 실패해도 로컬 상태는 초기화
   */
  const logout = useCallback(async (): Promise<void> => {
    try {
      await authAPI.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // 로그아웃 실패해도 로컬 상태 초기화
      setUser(null);
    }
  }, []);

  const value: AuthContextType = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    signup,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// ============================================================================
// useAuth Hook
// ============================================================================

/**
 * 인증 컨텍스트 훅
 * @throws Error AuthProvider 외부에서 사용 시
 */
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

