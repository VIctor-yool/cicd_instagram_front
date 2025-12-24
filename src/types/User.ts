/**
 * User 타입 정의
 * @deprecated Use User from '@/types/api' instead
 */
export interface User {
  id: string;
  nickname: string;
  password?: string; // 클라이언트에서는 일반적으로 password 필드가 없어야 함
  profile_url: string | null;
  created_at?: string;
}