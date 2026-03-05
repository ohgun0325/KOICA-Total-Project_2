'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * 반응형 메인 페이지 컴포넌트
 * 
 * 정책 준수:
 * - 하나의 컴포넌트로 모바일/데스크톱 통합
 * - Tailwind CSS 반응형 variant만 사용 (sm:, md:, lg: 등)
 * - 사이드바: 데스크톱(왼쪽 고정) / 모바일(오른쪽 Sheet)
 * - 통계 카드: 데스크톱(가로 배치) / 모바일(세로 스택)
 */
export default function MainPage() {
  const router = useRouter();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // 샘플 데이터
  const totalRevenue = 80000;
  const totalProductsRevenue = 39730000;
  const totalSales = totalRevenue + totalProductsRevenue;
  const activeMembers = 2;
  const upcomingMatches = 2;

  const recentActivities = [
    { text: '홍길동님이 경기 티켓을 예매했습니다', time: '5분 전' },
    { text: '김철수님이 베팅을 했습니다', time: '12분 전' },
  ];

  const menuItems = [
    { icon: '📊', label: '대시보드', active: true },
    { icon: '🎫', label: '경기 예매' },
    { icon: '📈', label: '베팅' },
    { icon: '📦', label: '상품' },
    { icon: '👥', label: '멤버' },
  ];

  const handleUploadClick = () => {
    router.push('/main/upload');
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* 데스크톱 사이드바 (lg 이상에서만 표시, 왼쪽 고정) */}
      <aside
        className={cn(
          'hidden lg:flex lg:flex-col',
          'w-64 bg-white shadow-lg border-r border-gray-200'
        )}
        aria-label="사이드바"
      >
        {/* 사이드바 헤더 */}
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-bold">메뉴</h2>
        </div>

        {/* 메뉴 항목 */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {menuItems.map((item, index) => (
              <div
                key={index}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                  item.active
                    ? 'bg-gray-100'
                    : 'hover:bg-gray-50'
                )}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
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
              'w-64 bg-white shadow-2xl',
              'transform transition-transform duration-300 ease-out',
              'lg:hidden',
              mobileSidebarOpen ? 'translate-x-0' : 'translate-x-full'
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
            <div className="overflow-y-auto h-[calc(100%-4rem)] p-4">
              <div className="space-y-2">
                {menuItems.map((item, index) => (
                  <div
                    key={index}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors',
                      item.active
                        ? 'bg-gray-100'
                        : 'hover:bg-gray-50'
                    )}
                  >
                    <span className="text-xl">{item.icon}</span>
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </>
      )}

      {/* 메인 콘텐츠 영역 - 반응형: 모바일(전체 너비) / 데스크톱(사이드바 제외) */}
      <main className="flex-1 flex flex-col lg:ml-0">
        {/* 상단 헤더 영역 - 파일 업로드 버튼 포함 */}
        <header className="w-full bg-white border-b border-gray-200 px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-lg sm:text-xl font-bold text-gray-900">대시보드</h1>
            <div className="flex items-center gap-3">
              {/* 파일 업로드 버튼 */}
              <button
                onClick={handleUploadClick}
                className={cn(
                  'flex items-center gap-2',
                  'px-4 py-2 rounded-lg',
                  'bg-blue-600 text-white',
                  'hover:bg-blue-700',
                  'transition-colors',
                  'text-sm sm:text-base',
                  'font-medium',
                  'shadow-sm hover:shadow-md'
                )}
              >
                <svg
                  className="h-4 w-4 sm:h-5 sm:w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <span>파일 업로드</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-2xl space-y-4 sm:space-y-6 lg:space-y-8">
            {/* 총 매출 카드 - 반응형: 모바일(작은 패딩) / 데스크톱(큰 패딩) */}
            <div className="bg-gray-50 rounded-lg p-4 sm:p-6 transition-shadow hover:shadow-md">
              <p className="text-xs sm:text-sm text-gray-600 mb-2">총 매출</p>
              <p className="text-2xl sm:text-3xl font-bold">₩{totalSales.toLocaleString()}</p>
            </div>

            {/* 예매 티켓 카드 */}
            <div className="bg-gray-50 rounded-lg p-4 sm:p-6 transition-shadow hover:shadow-md">
              <p className="text-xs sm:text-sm text-gray-600 mb-2">예매 티켓</p>
              <p className="text-2xl sm:text-3xl font-bold">{upcomingMatches}</p>
            </div>

            {/* 최근 활동 카드 */}
            <div className="bg-gray-50 rounded-lg p-4 sm:p-6 transition-shadow hover:shadow-md">
              <h3 className="text-base sm:text-lg font-bold mb-3 sm:mb-4">최근 활동</h3>
              <div className="space-y-3 sm:space-y-4">
                {recentActivities.map((activity, index) => (
                  <div key={index}>
                    <p className="text-sm sm:text-base text-gray-800">{activity.text}</p>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">{activity.time}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
