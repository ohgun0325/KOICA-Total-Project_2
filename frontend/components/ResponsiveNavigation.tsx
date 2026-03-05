'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * 메뉴 아이템 타입 정의
 */
export interface MenuItem {
  icon?: string;
  label: string;
  href?: string;
  active?: boolean;
  onClick?: () => void;
}

/**
 * ResponsiveNavigation Props
 */
export interface ResponsiveNavigationProps {
  title?: string;
  items: MenuItem[];
  className?: string;
}

/**
 * 반응형 네비게이션 컴포넌트
 * 
 * 데스크톱(lg 이상): 가로 메뉴 바 형태로 표시
 * 모바일(lg 미만): 햄버거 메뉴 버튼 → 클릭 시 하단에서 Sheet 형태로 표시
 * 
 * 하나의 컴포넌트로 모바일/데스크톱을 모두 처리하며,
 * Tailwind CSS의 반응형 variant만 사용 (useMediaQuery 사용 안 함)
 */
export default function ResponsiveNavigation({
  title = '메뉴',
  items,
  className,
}: ResponsiveNavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav
      className={cn(
        'bg-white border-b border-gray-200 shadow-sm',
        className
      )}
      role="navigation"
      aria-label="메인 네비게이션"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* 로고/제목 영역 - 모든 화면 크기에서 표시 */}
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-gray-900">{title}</h1>
          </div>

          {/* 데스크톱 메뉴 (lg 이상에서만 표시) */}
          <div className="hidden lg:flex lg:items-center lg:space-x-1">
            {items.map((item, index) => (
              <button
                key={index}
                onClick={item.onClick}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                  'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                  item.active
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
                aria-current={item.active ? 'page' : undefined}
              >
                {item.icon && <span className="mr-2">{item.icon}</span>}
                {item.label}
              </button>
            ))}
          </div>

          {/* 모바일 햄버거 버튼 (lg 미만에서만 표시) */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={cn(
              'lg:hidden p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100',
              'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
            )}
            aria-label="메뉴 열기"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {mobileMenuOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* 모바일 메뉴 (lg 미만에서만 표시, Sheet 형태) */}
      {mobileMenuOpen && (
        <>
          {/* 오버레이 배경 */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* 모바일 메뉴 패널 (하단에서 올라오는 Sheet 형태) */}
          <div
            id="mobile-menu"
            className={cn(
              'fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50',
              'lg:hidden transform transition-transform duration-300 ease-out',
              mobileMenuOpen ? 'translate-y-0' : 'translate-y-full'
            )}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-menu-title"
          >
            {/* Sheet 헤더 */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 id="mobile-menu-title" className="text-lg font-bold text-gray-900">
                {title}
              </h2>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                aria-label="메뉴 닫기"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* 메뉴 아이템 목록 */}
            <div className="max-h-[60vh] overflow-y-auto p-4">
              <div className="space-y-2">
                {items.map((item, index) => (
                  <button
                    key={index}
                    onClick={() => {
                      item.onClick?.();
                      setMobileMenuOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left',
                      'transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                      item.active
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-700 hover:bg-gray-100'
                    )}
                    aria-current={item.active ? 'page' : undefined}
                  >
                    {item.icon && <span className="text-xl">{item.icon}</span>}
                    <span className="font-medium">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
