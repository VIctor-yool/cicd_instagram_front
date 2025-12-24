/**
 * 네비게이션 바 컴포넌트
 * 
 * 인증된 사용자에게 표시되는 상단 네비게이션 바
 */

import React from 'react';
import Link from 'next/link';
import { Home, Search, Compass, Heart, User, LogOut } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

// ============================================================================
// Component
// ============================================================================

const Navbar: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();

  /**
   * 로그아웃 처리
   */
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // 로그인하지 않은 경우 네비게이션 바 숨김
  if (!isAuthenticated) {
    return null;
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-300">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-2xl font-bold tracking-tight">
              Instagram
            </Link>
          </div>

          {/* Search */}
          <div className="hidden md:flex flex-1 max-w-xs mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search"
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:bg-white focus:border-gray-400"
              />
            </div>
          </div>

          {/* Navigation Icons */}
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:opacity-50 transition-opacity">
              <Home className="w-6 h-6" />
            </Link>
            <button className="hidden md:block hover:opacity-50 transition-opacity">
              <Search className="w-6 h-6 md:hidden" />
            </button>
            <Link href="/create" className="hover:opacity-50 transition-opacity">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
            </Link>
            <button className="hover:opacity-50 transition-opacity">
              <Compass className="w-6 h-6" />
            </button>
            <button className="hover:opacity-50 transition-opacity relative">
              <Heart className="w-6 h-6" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-white text-xs">
                3
              </span>
            </button>
            <Link href="/profile" className="hover:opacity-50 transition-opacity">
              <User className="w-6 h-6" />
            </Link>
            <button
              onClick={handleLogout}
              className="hover:opacity-50 transition-opacity"
              title="Logout"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
