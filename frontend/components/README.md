# 반응형 컴포넌트 사용 가이드

이 디렉토리에는 shadcn/ui 정책에 따라 구현된 반응형 컴포넌트들이 있습니다.

## 구현된 컴포넌트

### 1. ResponsiveNavigation
반응형 네비게이션 바 컴포넌트
- **데스크톱 (lg 이상)**: 가로 메뉴 바 형태
- **모바일 (lg 미만)**: 햄버거 메뉴 → 하단 Sheet 형태

### 2. ResponsiveLayout
반응형 레이아웃 컴포넌트
- **데스크톱 (lg 이상)**: 사이드바가 왼쪽에 고정
- **모바일 (lg 미만)**: 사이드바가 오른쪽에서 슬라이드 인

### 3. ResponsiveCard
반응형 카드 컴포넌트
- 화면 크기에 따라 자동으로 패딩과 폰트 크기 조정

### 4. ResponsiveGrid
반응형 그리드 컴포넌트
- 화면 크기에 따라 열 개수 자동 조정

## 사용 예시

### ResponsiveNavigation 사용

```tsx
import ResponsiveNavigation from '@/components/ResponsiveNavigation';

const menuItems = [
  { icon: '📊', label: '대시보드', active: true },
  { icon: '🎫', label: '경기 예매' },
  { icon: '📈', label: '베팅' },
];

<ResponsiveNavigation title="메뉴" items={menuItems} />
```

### ResponsiveLayout 사용

```tsx
import ResponsiveLayout from '@/components/ResponsiveLayout';

<ResponsiveLayout
  sidebar={
    <div className="p-4">
      <h2>사이드바 내용</h2>
    </div>
  }
>
  <div>메인 콘텐츠</div>
</ResponsiveLayout>
```

### ResponsiveCard 사용

```tsx
import ResponsiveCard from '@/components/ResponsiveCard';

<ResponsiveCard
  title="총 매출"
  description="이번 달 총 매출액"
  variant="elevated"
>
  <p className="text-3xl font-bold">₩39,810,000</p>
</ResponsiveCard>
```

### ResponsiveGrid 사용

```tsx
import ResponsiveGrid from '@/components/ResponsiveGrid';
import ResponsiveCard from '@/components/ResponsiveCard';

<ResponsiveGrid cols={{ mobile: 1, tablet: 2, desktop: 3 }}>
  <ResponsiveCard title="카드 1">내용 1</ResponsiveCard>
  <ResponsiveCard title="카드 2">내용 2</ResponsiveCard>
  <ResponsiveCard title="카드 3">내용 3</ResponsiveCard>
</ResponsiveGrid>
```

## 주요 특징

1. **하나의 컴포넌트로 통합**: 모바일/데스크톱 별도 컴포넌트 불필요
2. **순수 Tailwind CSS**: `useMediaQuery` 최소화, 반응형 variant만 사용
3. **접근성 지원**: ARIA 속성 및 키보드 네비게이션 지원
4. **TypeScript**: 완전한 타입 안정성
5. **Hydration 안전**: SSR/CSR 호환
