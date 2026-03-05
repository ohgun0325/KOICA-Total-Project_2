'use client';

import { useState, useRef } from 'react';
import { cn } from '@/lib/utils';

// 타입 정의
interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  date: string;
  venue: string;
  availableTickets: number;
  totalTickets: number;
  status: 'upcoming' | 'live' | 'finished';
}

interface Bet {
  id: string;
  matchId: string;
  userId: string;
  betType: 'win' | 'draw' | 'lose';
  amount: number;
  odds: number;
  predictedWinRate: number;
  status: 'pending' | 'won' | 'lost';
  createdAt: string;
}

interface Product {
  id: string;
  name: string;
  type: 'merchandise' | 'voucher' | 'experience';
  price: number;
  stock: number;
  sales: number;
  revenue: number;
}

interface Member {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user' | 'vip';
  totalBets: number;
  totalSpent: number;
  joinDate: string;
  status: 'active' | 'inactive' | 'suspended';
}

/**
 * 반응형 어드민 대시보드 컴포넌트
 * 
 * 정책 준수:
 * - 하나의 컴포넌트로 모바일/데스크톱 통합
 * - Tailwind CSS 반응형 variant만 사용 (sm:, md:, lg: 등)
 * - JavaScript 훅 없이 CSS만으로 완벽 대응
 * - 탭 네비게이션: 데스크톱(가로 메뉴) / 모바일(햄버거 → Sheet)
 * - 테이블: 데스크톱(테이블) / 모바일(카드 형태)
 * - 통계 카드: 데스크톱(3~4열) / 모바일(1~2열)
 */
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'matches' | 'bets' | 'products' | 'members'>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // 샘플 데이터
  const matches: Match[] = [
    {
      id: '1',
      homeTeam: '맨체스터 유나이티드',
      awayTeam: '리버풀',
      date: '2024-02-15 20:00',
      venue: '올드 트래퍼드',
      availableTickets: 450,
      totalTickets: 75000,
      status: 'upcoming',
    },
    {
      id: '2',
      homeTeam: '바르셀로나',
      awayTeam: '레알 마드리드',
      date: '2024-02-18 22:00',
      venue: '캄프 누',
      availableTickets: 1200,
      totalTickets: 99354,
      status: 'upcoming',
    },
  ];

  const bets: Bet[] = [
    {
      id: '1',
      matchId: '1',
      userId: 'user1',
      betType: 'win',
      amount: 50000,
      odds: 2.5,
      predictedWinRate: 65.2,
      status: 'pending',
      createdAt: '2024-02-10 14:30',
    },
    {
      id: '2',
      matchId: '1',
      userId: 'user2',
      betType: 'lose',
      amount: 30000,
      odds: 3.2,
      predictedWinRate: 28.5,
      status: 'pending',
      createdAt: '2024-02-10 15:20',
    },
  ];

  const products: Product[] = [
    {
      id: '1',
      name: '유니폼 세트',
      type: 'merchandise',
      price: 89000,
      stock: 150,
      sales: 320,
      revenue: 28480000,
    },
    {
      id: '2',
      name: 'VIP 경기 관람권',
      type: 'experience',
      price: 250000,
      stock: 20,
      sales: 45,
      revenue: 11250000,
    },
  ];

  const members: Member[] = [
    {
      id: '1',
      name: '홍길동',
      email: 'hong@example.com',
      role: 'vip',
      totalBets: 45,
      totalSpent: 2500000,
      joinDate: '2023-01-15',
      status: 'active',
    },
    {
      id: '2',
      name: '김철수',
      email: 'kim@example.com',
      role: 'user',
      totalBets: 12,
      totalSpent: 450000,
      joinDate: '2023-06-20',
      status: 'active',
    },
  ];

  // 통계 계산
  const totalRevenue = bets.reduce((sum, bet) => sum + bet.amount, 0);
  const totalProductsRevenue = products.reduce((sum, p) => sum + p.revenue, 0);
  const activeMembers = members.filter(m => m.status === 'active').length;
  const upcomingMatches = matches.filter(m => m.status === 'upcoming').length;

  const tabs = [
    { id: 'overview', label: '개요', emoji: '📊' },
    { id: 'matches', label: '경기 관리', emoji: '🎫' },
    { id: 'bets', label: '베팅 관리', emoji: '🎯' },
    { id: 'products', label: '상품 관리', emoji: '📦' },
    { id: 'members', label: '멤버 관리', emoji: '👤' },
  ];

  // 파일 업로드 핸들러
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // TODO: 실제 파일 업로드 로직 구현
      console.log('파일 업로드:', file.name);
      
      // 예시: FormData를 사용한 업로드
      // const formData = new FormData();
      // formData.append('file', file);
      // await fetch('/api/upload', { method: 'POST', body: formData });
      
      // 업로드 완료 후 처리
      alert(`파일 "${file.name}" 업로드 완료`);
    } catch (error) {
      console.error('파일 업로드 실패:', error);
      alert('파일 업로드에 실패했습니다.');
    } finally {
      setIsUploading(false);
      // input 초기화
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 파일 업로드 버튼 클릭 핸들러
  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* 헤더 - 반응형: 모바일에서 작은 패딩, 데스크톱에서 큰 패딩 */}
      <header className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="flex items-center justify-between flex-col sm:flex-row gap-3 sm:gap-0">
            {/* 왼쪽: 제목 영역 - 반응형: 모바일(가운데) / 데스크톱(왼쪽) */}
            <div className="flex-1 sm:flex-none text-center sm:text-left">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">⚽ 어드민 대시보드</h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">축구 경기 예매 및 베팅 시스템 관리</p>
            </div>

            {/* 오른쪽: 파일 업로드 버튼 - 반응형: 모바일(전체 너비) / 데스크톱(자동 크기) */}
            <div className="w-full sm:w-auto flex justify-center sm:justify-end">
              <button
                onClick={handleUploadClick}
                disabled={isUploading}
                className={cn(
                  // 기본 스타일
                  'inline-flex items-center justify-center',
                  'px-4 sm:px-5 lg:px-6',
                  'py-2 sm:py-2.5 lg:py-3',
                  'w-full sm:w-auto',
                  'text-sm sm:text-base',
                  'font-medium',
                  'rounded-lg',
                  'transition-all duration-200',
                  // 색상 및 호버 효과
                  'bg-blue-600 text-white',
                  'hover:bg-blue-700',
                  'active:bg-blue-800',
                  'disabled:bg-gray-400 disabled:cursor-not-allowed',
                  // 그림자 효과
                  'shadow-sm hover:shadow-md',
                  // 포커스 스타일 (접근성)
                  'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
                )}
                aria-label="파일 업로드"
                aria-disabled={isUploading}
              >
                {/* 아이콘 - 반응형: 모바일(작은 아이콘) / 데스크톱(큰 아이콘) */}
                <svg
                  className={cn(
                    'w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6',
                    'mr-2 sm:mr-2.5',
                    isUploading && 'animate-spin'
                  )}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  {isUploading ? (
                    // 로딩 스피너
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  ) : (
                    // 업로드 아이콘
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  )}
                </svg>
                {/* 버튼 텍스트 - 반응형: 모바일(짧은 텍스트) / 데스크톱(긴 텍스트) */}
                <span className="hidden sm:inline">
                  {isUploading ? '업로드 중...' : '파일 업로드'}
                </span>
                <span className="sm:hidden">
                  {isUploading ? '업로드 중' : '업로드'}
                </span>
              </button>

              {/* 숨겨진 파일 입력 */}
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileUpload}
                className="hidden"
                aria-label="파일 선택"
                accept="*/*" // 필요에 따라 파일 타입 제한 (예: "image/*", ".pdf,.doc,.docx")
              />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8">
        {/* 통계 카드 그리드 - 반응형: 모바일 1열, 태블릿 2열, 데스크톱 4열 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-600">총 베팅 금액</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 sm:mt-2 truncate">
                  {totalRevenue.toLocaleString()}원
                </p>
              </div>
              <div className="bg-blue-100 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                <span className="text-lg sm:text-2xl">📈</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-600">상품 판매 수익</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 sm:mt-2 truncate">
                  {totalProductsRevenue.toLocaleString()}원
                </p>
              </div>
              <div className="bg-green-100 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                <span className="text-lg sm:text-2xl">🛒</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-600">활성 멤버</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 sm:mt-2">{activeMembers}명</p>
              </div>
              <div className="bg-purple-100 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                <span className="text-lg sm:text-2xl">👥</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6 border border-slate-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium text-slate-600">예정된 경기</p>
                <p className="text-xl sm:text-2xl font-bold text-slate-900 mt-1 sm:mt-2">{upcomingMatches}경기</p>
              </div>
              <div className="bg-orange-100 p-2 sm:p-3 rounded-full flex-shrink-0 ml-2">
                <span className="text-lg sm:text-2xl">📅</span>
              </div>
            </div>
          </div>
        </div>

        {/* 탭 네비게이션 - 반응형: 데스크톱(가로 메뉴) / 모바일(햄버거 → Sheet) */}
        <div className="bg-white rounded-lg shadow mb-4 sm:mb-6 border border-slate-200">
          {/* 데스크톱 탭 네비게이션 (lg 이상에서만 표시) */}
          <div className="hidden lg:block border-b border-slate-200">
            <nav className="flex space-x-1 px-4 sm:px-6" aria-label="Tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    'flex items-center gap-2 py-3 sm:py-4 px-2 sm:px-4 border-b-2 font-medium text-xs sm:text-sm transition-colors',
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                  )}
                >
                  <span className="text-base sm:text-lg">{tab.emoji}</span>
                  <span className="hidden xl:inline">{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          {/* 모바일 탭 선택기 (lg 미만에서만 표시) */}
          <div className="lg:hidden p-4 border-b border-slate-200">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="w-full flex items-center justify-between p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
              aria-label="탭 메뉴 열기"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">
                  {tabs.find(t => t.id === activeTab)?.emoji}
                </span>
                <span className="font-medium text-slate-900">
                  {tabs.find(t => t.id === activeTab)?.label}
                </span>
              </div>
              <svg
                className="w-5 h-5 text-slate-500"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>

        {/* 모바일 탭 Sheet (lg 미만에서만 표시) */}
        {mobileMenuOpen && (
          <>
            {/* 오버레이 */}
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Sheet 패널 */}
            <div
              className={cn(
                'fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl shadow-2xl z-50 lg:hidden',
                'transform transition-transform duration-300 ease-out',
                mobileMenuOpen ? 'translate-y-0' : 'translate-y-full'
              )}
              role="dialog"
              aria-modal="true"
              aria-labelledby="mobile-tabs-title"
            >
              {/* Sheet 헤더 */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 id="mobile-tabs-title" className="text-lg font-bold text-gray-900">
                  메뉴 선택
                </h2>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  aria-label="메뉴 닫기"
                >
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* 탭 목록 */}
              <div className="max-h-[60vh] overflow-y-auto p-4">
                <div className="space-y-2">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setActiveTab(tab.id as any);
                        setMobileMenuOpen(false);
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors',
                        'focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500',
                        activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700'
                          : 'text-gray-700 hover:bg-gray-100'
                      )}
                      aria-current={activeTab === tab.id ? 'page' : undefined}
                    >
                      <span className="text-xl">{tab.emoji}</span>
                      <span className="font-medium">{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* 탭 컨텐츠 */}
        <div className="bg-white rounded-lg shadow border border-slate-200">
          {activeTab === 'overview' && (
            <div className="p-4 sm:p-6">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 mb-4">대시보드 개요</h2>
              {/* 반응형 그리드: 모바일 1열, 데스크톱 2열 */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">최근 베팅 현황</h3>
                  <div className="space-y-2 sm:space-y-3">
                    {bets.slice(0, 5).map((bet) => (
                      <div key={bet.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-slate-900">베팅 #{bet.id}</p>
                          <p className="text-xs text-slate-500">
                            승률: {bet.predictedWinRate.toFixed(1)}% | 배당: {bet.odds}x
                          </p>
                        </div>
                        <div className="text-right ml-2 flex-shrink-0">
                          <p className="text-xs sm:text-sm font-semibold text-slate-900">
                            {bet.amount.toLocaleString()}원
                          </p>
                          <span
                            className={cn(
                              'text-xs px-2 py-1 rounded',
                              bet.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : bet.status === 'won'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            )}
                          >
                            {bet.status === 'pending' ? '대기' : bet.status === 'won' ? '승리' : '패배'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">인기 상품</h3>
                  <div className="space-y-2 sm:space-y-3">
                    {products.map((product) => (
                      <div key={product.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                        <div className="flex-1 min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-slate-900 truncate">{product.name}</p>
                          <p className="text-xs text-slate-500">
                            판매량: {product.sales}개 | 재고: {product.stock}개
                          </p>
                        </div>
                        <div className="text-right ml-2 flex-shrink-0">
                          <p className="text-xs sm:text-sm font-semibold text-slate-900">
                            {product.revenue.toLocaleString()}원
                          </p>
                          <p className="text-xs text-slate-500">
                            {product.price.toLocaleString()}원
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'matches' && (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">경기 관리</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium w-full sm:w-auto">
                  + 새 경기 추가
                </button>
              </div>
              
              {/* 데스크톱 테이블 (md 이상에서만 표시) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        경기
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        날짜/시간
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        경기장
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        티켓 현황
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        상태
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        액션
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {matches.map((match) => (
                      <tr key={match.id} className="hover:bg-slate-50">
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-slate-900">
                            {match.homeTeam} vs {match.awayTeam}
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {match.date}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {match.venue}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-slate-900">
                            {match.availableTickets.toLocaleString()} / {match.totalTickets.toLocaleString()}
                          </div>
                          <div className="w-full bg-slate-200 rounded-full h-2 mt-1">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${(match.availableTickets / match.totalTickets) * 100}%`,
                              }}
                            ></div>
                          </div>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                              match.status === 'upcoming'
                                ? 'bg-green-100 text-green-800'
                                : match.status === 'live'
                                ? 'bg-red-100 text-red-800'
                                : 'bg-gray-100 text-gray-800'
                            )}
                          >
                            {match.status === 'upcoming' ? '예정' : match.status === 'live' ? '진행중' : '종료'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900 mr-3">수정</button>
                          <button className="text-red-600 hover:text-red-900">삭제</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 형태 (md 미만에서만 표시) */}
              <div className="md:hidden space-y-4">
                {matches.map((match) => (
                  <div key={match.id} className="border border-slate-200 rounded-lg p-4 bg-white">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-1">
                          {match.homeTeam} vs {match.awayTeam}
                        </h3>
                        <p className="text-xs text-slate-500">{match.date}</p>
                        <p className="text-xs text-slate-500">{match.venue}</p>
                      </div>
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0',
                          match.status === 'upcoming'
                            ? 'bg-green-100 text-green-800'
                            : match.status === 'live'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        )}
                      >
                        {match.status === 'upcoming' ? '예정' : match.status === 'live' ? '진행중' : '종료'}
                      </span>
                    </div>
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>티켓 현황</span>
                        <span>
                          {match.availableTickets.toLocaleString()} / {match.totalTickets.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{
                            width: `${(match.availableTickets / match.totalTickets) * 100}%`,
                          }}
                        ></div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 text-blue-600 hover:text-blue-900 text-xs font-medium py-2 border border-blue-600 rounded-lg">
                        수정
                      </button>
                      <button className="flex-1 text-red-600 hover:text-red-900 text-xs font-medium py-2 border border-red-600 rounded-lg">
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'bets' && (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">베팅 관리</h2>
                <div className="flex gap-2 w-full sm:w-auto">
                  <select className="flex-1 sm:flex-none border border-slate-300 rounded-lg px-3 py-2 text-xs sm:text-sm">
                    <option>전체 상태</option>
                    <option>대기중</option>
                    <option>승리</option>
                    <option>패배</option>
                  </select>
                </div>
              </div>
              
              {/* 데스크톱 테이블 (md 이상에서만 표시) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        베팅 ID
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        경기
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        베팅 타입
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        금액
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        배당률
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        예상 승률
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        상태
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {bets.map((bet) => {
                      const match = matches.find(m => m.id === bet.matchId);
                      return (
                        <tr key={bet.id} className="hover:bg-slate-50">
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                            #{bet.id}
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                            {match ? `${match.homeTeam} vs ${match.awayTeam}` : 'N/A'}
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <span
                              className={cn(
                                'px-2 py-1 text-xs font-semibold rounded',
                                bet.betType === 'win'
                                  ? 'bg-green-100 text-green-800'
                                  : bet.betType === 'draw'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : 'bg-red-100 text-red-800'
                              )}
                            >
                              {bet.betType === 'win' ? '승리' : bet.betType === 'draw' ? '무승부' : '패배'}
                            </span>
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            {bet.amount.toLocaleString()}원
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                            {bet.odds}x
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-slate-200 rounded-full h-2 mr-2">
                                <div
                                  className="bg-blue-600 h-2 rounded-full"
                                  style={{ width: `${bet.predictedWinRate}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-slate-900">{bet.predictedWinRate.toFixed(1)}%</span>
                            </div>
                          </td>
                          <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                            <span
                              className={cn(
                                'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                                bet.status === 'pending'
                                  ? 'bg-yellow-100 text-yellow-800'
                                  : bet.status === 'won'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              )}
                            >
                              {bet.status === 'pending' ? '대기중' : bet.status === 'won' ? '승리' : '패배'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 형태 (md 미만에서만 표시) */}
              <div className="md:hidden space-y-4">
                {bets.map((bet) => {
                  const match = matches.find(m => m.id === bet.matchId);
                  return (
                    <div key={bet.id} className="border border-slate-200 rounded-lg p-4 bg-white">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="text-sm font-semibold text-slate-900 mb-1">베팅 #{bet.id}</h3>
                          <p className="text-xs text-slate-500">
                            {match ? `${match.homeTeam} vs ${match.awayTeam}` : 'N/A'}
                          </p>
                        </div>
                        <span
                          className={cn(
                            'px-2 py-1 text-xs font-semibold rounded flex-shrink-0',
                            bet.status === 'pending'
                              ? 'bg-yellow-100 text-yellow-800'
                              : bet.status === 'won'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          )}
                        >
                          {bet.status === 'pending' ? '대기중' : bet.status === 'won' ? '승리' : '패배'}
                        </span>
                      </div>
                      <div className="space-y-2 mb-3">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600">베팅 타입:</span>
                          <span
                            className={cn(
                              'px-2 py-1 text-xs font-semibold rounded',
                              bet.betType === 'win'
                                ? 'bg-green-100 text-green-800'
                                : bet.betType === 'draw'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            )}
                          >
                            {bet.betType === 'win' ? '승리' : bet.betType === 'draw' ? '무승부' : '패배'}
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600">금액:</span>
                          <span className="font-semibold text-slate-900">{bet.amount.toLocaleString()}원</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-600">배당률:</span>
                          <span className="font-semibold text-slate-900">{bet.odds}x</span>
                        </div>
                        <div className="flex justify-between text-xs items-center">
                          <span className="text-slate-600">예상 승률:</span>
                          <div className="flex items-center">
                            <div className="w-16 bg-slate-200 rounded-full h-2 mr-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{ width: `${bet.predictedWinRate}%` }}
                              ></div>
                            </div>
                            <span className="text-xs font-semibold text-slate-900">{bet.predictedWinRate.toFixed(1)}%</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'products' && (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">상품 관리</h2>
                <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium w-full sm:w-auto">
                  + 새 상품 추가
                </button>
              </div>
              {/* 반응형 그리드: 모바일 1열, 태블릿 2열, 데스크톱 3열 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {products.map((product) => (
                  <div key={product.id} className="border border-slate-200 rounded-lg p-4 sm:p-6 hover:shadow-lg transition-shadow bg-white">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-base sm:text-lg font-semibold text-slate-900 truncate">{product.name}</h3>
                        <span
                          className={cn(
                            'mt-1 inline-block px-2 py-1 text-xs font-medium rounded',
                            product.type === 'merchandise'
                              ? 'bg-blue-100 text-blue-800'
                              : product.type === 'voucher'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-orange-100 text-orange-800'
                          )}
                        >
                          {product.type === 'merchandise' ? '상품' : product.type === 'voucher' ? '쿠폰' : '체험'}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-slate-600">가격:</span>
                        <span className="font-semibold text-slate-900">{product.price.toLocaleString()}원</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-slate-600">재고:</span>
                        <span className="font-semibold text-slate-900">{product.stock}개</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-slate-600">판매량:</span>
                        <span className="font-semibold text-slate-900">{product.sales}개</span>
                      </div>
                      <div className="flex justify-between text-xs sm:text-sm">
                        <span className="text-slate-600">총 수익:</span>
                        <span className="font-semibold text-green-600">{product.revenue.toLocaleString()}원</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium">
                        수정
                      </button>
                      <button className="flex-1 bg-red-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-red-700 text-xs sm:text-sm font-medium">
                        삭제
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'members' && (
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-0 mb-4">
                <h2 className="text-lg sm:text-xl font-bold text-slate-900">멤버 관리</h2>
                <div className="flex gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    placeholder="멤버 검색..."
                    className="flex-1 sm:flex-none border border-slate-300 rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm"
                  />
                  <button className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-700 text-xs sm:text-sm font-medium whitespace-nowrap">
                    + 새 멤버 추가
                  </button>
                </div>
              </div>
              
              {/* 데스크톱 테이블 (md 이상에서만 표시) */}
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        이름
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        이메일
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        역할
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        총 베팅 수
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        총 지출
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        가입일
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        상태
                      </th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        액션
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {members.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50">
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                          {member.name}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {member.email}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                              member.role === 'admin'
                                ? 'bg-red-100 text-red-800'
                                : member.role === 'vip'
                                ? 'bg-purple-100 text-purple-800'
                                : 'bg-blue-100 text-blue-800'
                            )}
                          >
                            {member.role === 'admin' ? '관리자' : member.role === 'vip' ? 'VIP' : '일반'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                          {member.totalBets}회
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-900">
                          {member.totalSpent.toLocaleString()}원
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                          {member.joinDate}
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                          <span
                            className={cn(
                              'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                              member.status === 'active'
                                ? 'bg-green-100 text-green-800'
                                : member.status === 'inactive'
                                ? 'bg-gray-100 text-gray-800'
                                : 'bg-red-100 text-red-800'
                            )}
                          >
                            {member.status === 'active' ? '활성' : member.status === 'inactive' ? '비활성' : '정지'}
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button className="text-blue-600 hover:text-blue-900 mr-3">수정</button>
                          <button className="text-red-600 hover:text-red-900">정지</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 형태 (md 미만에서만 표시) */}
              <div className="md:hidden space-y-4">
                {members.map((member) => (
                  <div key={member.id} className="border border-slate-200 rounded-lg p-4 bg-white">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h3 className="text-sm font-semibold text-slate-900 mb-1">{member.name}</h3>
                        <p className="text-xs text-slate-500">{member.email}</p>
                      </div>
                      <span
                        className={cn(
                          'px-2 py-1 text-xs font-semibold rounded-full flex-shrink-0',
                          member.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : member.status === 'inactive'
                            ? 'bg-gray-100 text-gray-800'
                            : 'bg-red-100 text-red-800'
                        )}
                      >
                        {member.status === 'active' ? '활성' : member.status === 'inactive' ? '비활성' : '정지'}
                      </span>
                    </div>
                    <div className="space-y-2 mb-3">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">역할:</span>
                        <span
                          className={cn(
                            'px-2 py-1 text-xs font-semibold rounded-full',
                            member.role === 'admin'
                              ? 'bg-red-100 text-red-800'
                              : member.role === 'vip'
                              ? 'bg-purple-100 text-purple-800'
                              : 'bg-blue-100 text-blue-800'
                          )}
                        >
                          {member.role === 'admin' ? '관리자' : member.role === 'vip' ? 'VIP' : '일반'}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">총 베팅 수:</span>
                        <span className="font-semibold text-slate-900">{member.totalBets}회</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">총 지출:</span>
                        <span className="font-semibold text-slate-900">{member.totalSpent.toLocaleString()}원</span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-600">가입일:</span>
                        <span className="text-slate-500">{member.joinDate}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex-1 text-blue-600 hover:text-blue-900 text-xs font-medium py-2 border border-blue-600 rounded-lg">
                        수정
                      </button>
                      <button className="flex-1 text-red-600 hover:text-red-900 text-xs font-medium py-2 border border-red-600 rounded-lg">
                        정지
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
