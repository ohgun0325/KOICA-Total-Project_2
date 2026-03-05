'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

/**
 * ResponsiveGrid Props
 */
export interface ResponsiveGridProps {
  children: ReactNode;
  cols?: {
    mobile?: number; // 모바일 열 개수 (기본: 1)
    tablet?: number; // 태블릿 열 개수 (기본: 2)
    desktop?: number; // 데스크톱 열 개수 (기본: 3)
  };
  gap?: string;
  className?: string;
}

/**
 * 반응형 그리드 컴포넌트
 * 
 * 데스크톱(lg 이상): 3~4열 그리드
 * 태블릿(md 이상): 2열 그리드
 * 모바일(sm 미만): 1열 그리드
 * 
 * 하나의 컴포넌트로 모바일/데스크톱을 모두 처리하며,
 * Tailwind CSS의 반응형 variant만 사용
 */
export default function ResponsiveGrid({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'gap-4',
  className,
}: ResponsiveGridProps) {
  // Tailwind CSS 그리드 클래스 생성
  const gridColsClass = cn(
    // 모바일: 1열
    'grid-cols-1',
    // 태블릿 (md): 2열
    cols.tablet && `md:grid-cols-${cols.tablet}`,
    // 데스크톱 (lg): 3열
    cols.desktop && `lg:grid-cols-${cols.desktop}`
  );

  return (
    <div
      className={cn(
        'grid',
        gridColsClass,
        gap,
        className
      )}
      role="grid"
    >
      {children}
    </div>
  );
}
