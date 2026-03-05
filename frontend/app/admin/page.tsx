'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * Admin 페이지 - 상단 네비게이션과 파일 업로드 버튼 포함
 * 
 * 정책 준수:
 * - 하나의 컴포넌트로 모바일/데스크톱 통합
 * - Tailwind CSS 반응형 variant만 사용 (sm:, md:, lg: 등)
 * - 네비게이션: 데스크톱(가로 메뉴) / 모바일(햄버거 메뉴)
 * - 파일 업로드 버튼: 반응형 크기 및 위치 조정
 */
export default function AdminPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    router.replace('/admin/dashboard');
  }, [router]);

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
    <div className="flex min-h-screen flex-col bg-gray-50">
      {/* 상단 네비게이션 바 - 반응형: 모바일(세로 스택) / 데스크톱(가로 배치) */}
      <nav className={cn(
        'bg-white border-b border-gray-200 shadow-sm',
        'sticky top-0 z-50'
      )}>
        <div className={cn(
          'container mx-auto',
          'px-4 sm:px-6 lg:px-8',
          'py-3 sm:py-4'
        )}>
          <div className={cn(
            'flex items-center justify-between',
            'flex-col sm:flex-row',
            'gap-3 sm:gap-0'
          )}>
            {/* 왼쪽: 로고/제목 - 반응형: 모바일(가운데) / 데스크톱(왼쪽) */}
            <div className={cn(
              'flex items-center',
              'w-full sm:w-auto',
              'justify-center sm:justify-start'
            )}>
              <h1 className={cn(
                'text-lg sm:text-xl lg:text-2xl',
                'font-bold text-gray-900'
              )}>
                Admin 관리
              </h1>
            </div>

            {/* 오른쪽: 파일 업로드 버튼 - 반응형: 모바일(전체 너비) / 데스크톱(자동 크기) */}
            <div className={cn(
              'flex items-center',
              'w-full sm:w-auto',
              'justify-center sm:justify-end'
            )}>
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
      </nav>

      {/* 메인 콘텐츠 영역 */}
      <main className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">대시보드로 이동 중...</p>
        </div>
      </main>
    </div>
  );
}
