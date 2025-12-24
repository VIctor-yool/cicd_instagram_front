/**
 * API 클라이언트 및 API 함수들
 * 
 * 모든 API 요청은 여기서 중앙 관리됩니다.
 * JWT 쿠키는 자동으로 withCredentials 옵션으로 전송됩니다.
 */

import axios, { AxiosError, AxiosResponse } from 'axios';
import type {
  LoginRequest,
  SignupRequest,
  AuthResponse,
  UpdateProfileRequest,
  UserProfile,
  CreatePostRequest,
  Post,
  PostImage,
  ApiError,
} from '@/types/api';

// ============================================================================
// Axios Instance Configuration
// ============================================================================

/**
 * Axios 인스턴스 생성
 * baseURL은 환경변수에서 가져오거나 기본값 사용
 */
export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  withCredentials: true, // JWT 쿠키 자동 포함
  timeout: 10000, // 10초 타임아웃
});

// ============================================================================
// Request Interceptor
// ============================================================================

/**
 * Request 인터셉터
 * 필요시 인증 토큰이나 기타 헤더 추가 가능
 */
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ============================================================================
// Response Interceptor
// ============================================================================

/**
 * Response 인터셉터
 * 401 에러는 AuthContext의 refreshUser에서 처리
 * ProtectedRoute가 자동으로 /login으로 리다이렉트
 */
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    return Promise.reject(error);
  }
);

// ============================================================================
// Error Helpers
// ============================================================================

/**
 * API 에러 타입 가드
 */
export const isApiError = (error: unknown): error is AxiosError => {
  return axios.isAxiosError(error);
};

/**
 * API 에러에서 메시지 추출
 */
export const getErrorMessage = (error: unknown): string => {
  if (isApiError(error)) {
    return (error.response?.data as ApiError)?.message || error.message || '알 수 없는 오류가 발생했습니다.';
  }
  return error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
};

// ============================================================================
// Auth API
// ============================================================================

export const authAPI = {
  /**
   * 로그인
   * @param id 사용자 ID
   * @param password 비밀번호
   * @returns 인증 응답
   */
  login: async (id: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', { id, password });
    return response.data;
  },

  /**
   * 회원가입
   * @param data 회원가입 데이터
   * @returns 인증 응답
   */
  signup: async (data: SignupRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/signup', data);
    return response.data;
  },

  /**
   * 로그아웃
   * @returns 응답 데이터
   */
  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  /**
   * 현재 사용자 정보 조회
   * @returns 사용자 프로필
   */
  getCurrentUser: async (): Promise<UserProfile> => {
    const response = await api.get<UserProfile>('/users/me');
    return response.data;
  },
};

// ============================================================================
// User API
// ============================================================================

export const userAPI = {
  /**
   * 프로필 조회
   * @param userId 사용자 ID (없으면 현재 사용자)
   * @returns 사용자 프로필
   */
  getProfile: async (userId?: string): Promise<UserProfile> => {
    const url = userId ? `/users/${userId}` : '/users/me';
    const response = await api.get<UserProfile>(url);
    return response.data;
  },

  /**
   * 프로필 업데이트
   * @param data 업데이트할 프로필 데이터
   * @returns 업데이트된 사용자 프로필
   */
  updateProfile: async (data: UpdateProfileRequest): Promise<UserProfile> => {
    const response = await api.patch<UserProfile>('/users/me', data);
    return response.data;
  },
};

// ============================================================================
// Post API
// ============================================================================

export const postAPI = {
  /**
   * 피드 조회
   * @returns 게시글 배열
   */
  getFeed: async (): Promise<Post[]> => {
    const response = await api.get<Post[]>('/posts/feed');
    return response.data;
  },

  /**
   * 사용자 게시글 조회
   * @param userId 사용자 ID
   * @returns 게시글 이미지 배열
   */
  getUserPosts: async (userId: string): Promise<PostImage[]> => {
    const response = await api.get<PostImage[]>(`/posts/user/${userId}`);
    return response.data;
  },

  /**
   * 게시글 생성
   * @param data 게시글 데이터
   * @returns 생성된 게시글
   */
  createPost: async (data: CreatePostRequest): Promise<Post> => {
    const response = await api.post<Post>('/posts', data);
    return response.data;
  },
};
