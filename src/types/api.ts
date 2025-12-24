/**
 * API 관련 타입 정의
 */

// ============================================================================
// User Types
// ============================================================================

export interface User {
  id: string;
  nickname: string;
  profile_url: string | null;
  created_at?: string;
}

export interface UserProfile extends User {
  username?: string;
  bio?: string;
  postsCount?: number;
  followersCount?: number;
  followingCount?: number;
}

// ============================================================================
// Auth Types
// ============================================================================

export interface LoginRequest {
  id: string;
  password: string;
}

export interface SignupRequest {
  id: string;
  nickname: string;
  password: string;
  profile_url?: string;
}

export interface AuthResponse {
  message?: string;
  user?: UserProfile;
}

// ============================================================================
// Post Types
// ============================================================================

export interface Post {
  id: string;
  username: string;
  profileImage?: string;
  imageUrl: string;
  caption?: string;
  likes: number;
  comments: number;
  timestamp: string;
}

export interface PostImage {
  id: string;
  imageUrl: string;
  thumbnailUrl?: string;
}

export interface CreatePostRequest {
  imageUrl: string;
  caption?: string;
}

export interface UpdateProfileRequest {
  nickname?: string;
  bio?: string;
  profile_url?: string;
}

// ============================================================================
// API Error Types
// ============================================================================

export interface ApiError {
  message: string;
  statusCode?: number;
}

