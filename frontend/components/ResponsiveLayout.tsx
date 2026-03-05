'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

/**
 * ResponsiveLayout Props
 */
export interface ResponsiveLayoutProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
  sidebarWidth?: string;
  className?: string;
}

/**
 * 반응형 레이아웃 컴포넌트
 * 
 * 데스크톱(lg 이상): 사이드바가 왼쪽에 고정되어 표시
 * 모바일(lg 미만): 사이드바가 기본적으로 숨겨지고, 
 *                 햄버거 버튼 클릭 시 Sheet 형태로 오른쪽에서 슬라이드 인
 * 
 * 하나의 컴포넌트로 모바일/데스크톱을 모두 처리하며,
 * Tailwind CSS의 반응형 variant만 사용
 */
export default function ResponsiveLayout({
  sidebar,
  children,
  sidebarWidth = 'w-64',
  className,
}: ResponsiveLayoutProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className={cn('flex min-h-screen bg-gray-50', className)}>
      {/* 데스크톱 사이드바 (lg 이상에서만 표시, 고정) */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col',
          'bg-white shadow-lg border-r border-gray-200',
          sidebarWidth
        )}
        aria-label="사이드바"
      >
        {sidebar}
      </aside>

      {/* 모바일 햄버거 버튼 (lg 미만에서만 표시) */}
      <button
        onClick={() => setMobileSidebarOpen(true)}
        className={cn(
          'lg:hidden fixed top-4 left-4 z-30',
          'p-2 bg-white rounded-lg shadow-md',
          'text-gray-600 hover:text-gray-900 hover:bg-gray-100',
          'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
        )}
        aria-label="사이드바 열기"
        aria-expanded={mobileSidebarOpen}
      >
        <svg
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* 모바일 사이드바 오버레이 및 Sheet (lg 미만에서만 표시) */}
      {mobileSidebarOpen && (
        <>
          {/* 오버레이 배경 */}
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setMobileSidebarOpen(false)}
            aria-hidden="true"
          />

          {/* 모바일 사이드바 패널 (오른쪽에서 슬라이드 인) */}
          <aside
            className={cn(
              'fixed top-0 right-0 bottom-0 z-50',
              'bg-white shadow-2xl',
              'transform transition-transform duration-300 ease-out',
              'lg:hidden',
              mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full',
              sidebarWidth
            )}
            aria-label="모바일 사이드바"
            role="complementary"
          >
            {/* 닫기 버튼 */}
            <div className="flex items-center justify-end p-4 border-b border-gray-200">
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                aria-label="사이드바 닫기"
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

            {/* 사이드바 내용 */}
            <div className="overflow-y-auto h-[calc(100%-4rem)]">
              {sidebar}
            </div>
          </aside>
        </>
      )}

      {/* 메인 콘텐츠 영역 */}
      <main
        className={cn(
          'flex-1 flex flex-col',
          'lg:ml-0', // 데스크톱에서는 사이드바가 flex로 처리되므로 margin 불필요
          'transition-all duration-300'
        )}
      >
        {children}
      </main>
    </div>
  );
}
