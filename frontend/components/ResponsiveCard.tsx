'use client';

import { cn } from '@/lib/utils';
import { ReactNode } from 'react';

/**
 * ResponsiveCard Props
 */
export interface ResponsiveCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'outline' | 'elevated';
}

/**
 * 반응형 카드 컴포넌트
 * 
 * 데스크톱(lg 이상): 넓은 패딩과 여백, 큰 폰트 크기
 * 모바일(lg 미만): 좁은 패딩, 작은 폰트 크기, 전체 너비
 * 
 * 하나의 컴포넌트로 모바일/데스크톱을 모두 처리하며,
 * Tailwind CSS의 반응형 variant만 사용
 */
export default function ResponsiveCard({
  title,
  description,
  children,
  className,
  variant = 'default',
}: ResponsiveCardProps) {
  const variantStyles = {
    default: 'bg-white border border-gray-200',
    outline: 'bg-transparent border-2 border-gray-300',
    elevated: 'bg-white shadow-lg',
  };

  return (
    <div
      className={cn(
        'rounded-lg transition-all',
        // 반응형 패딩: 모바일은 작게, 데스크톱은 크게
        'p-4 sm:p-5 lg:p-6',
        // 반응형 폰트 크기
        'text-sm sm:text-base',
        variantStyles[variant],
        className
      )}
      role="article"
    >
      {title && (
        <h3
          className={cn(
            'font-bold mb-2',
            // 반응형 제목 크기
            'text-lg sm:text-xl lg:text-2xl'
          )}
        >
          {title}
        </h3>
      )}
      {description && (
        <p
          className={cn(
            'text-gray-600 mb-4',
            // 반응형 설명 크기
            'text-xs sm:text-sm lg:text-base'
          )}
        >
          {description}
        </p>
      )}
      <div className="text-gray-800">{children}</div>
    </div>
  );
}
