# shadcn/ui 설정 가이드

shadcn/ui 컴포넌트를 사용하기 위한 설정이 완료되었습니다.

## 설치된 설정

1. ✅ `components.json` - shadcn/ui 설정 파일
2. ✅ `lib/utils.ts` - cn() 유틸리티 함수
3. ✅ `app/globals.css` - shadcn/ui CSS 변수 추가

## 필요한 패키지 설치

다음 명령어로 필요한 패키지를 설치하세요:

```bash
npm install clsx tailwind-merge class-variance-authority lucide-react
```

또는 pnpm을 사용하는 경우:

```bash
pnpm add clsx tailwind-merge class-variance-authority lucide-react
```

## 컴포넌트 설치

이제 다음 명령어로 shadcn/ui 컴포넌트를 설치할 수 있습니다:

```bash
npx shadcn-ui@latest add select
npx shadcn-ui@latest add button
npx shadcn-ui@latest add card
npx shadcn-ui@latest add sheet
npx shadcn-ui@latest add dialog
```

또는 여러 컴포넌트를 한 번에:

```bash
npx shadcn-ui@latest add select button card sheet dialog
```

## 사용 예시

컴포넌트가 설치되면 다음과 같이 사용할 수 있습니다:

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function MyComponent() {
  return (
    <Select>
      <SelectTrigger>
        <SelectValue placeholder="선택하세요" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="option1">옵션 1</SelectItem>
        <SelectItem value="option2">옵션 2</SelectItem>
      </SelectContent>
    </Select>
  );
}
```

## 문제 해결

### Tailwind CSS v4 관련

현재 프로젝트는 Tailwind CSS v4를 사용하고 있습니다. shadcn/ui는 기본적으로 Tailwind CSS v3를 기준으로 하지만, 대부분의 컴포넌트는 v4에서도 작동합니다.

만약 스타일이 제대로 적용되지 않는다면:
1. `components.json`의 `tailwind.config` 설정을 확인하세요
2. 필요시 `tailwind.config.ts` 파일을 생성하세요

### 경로 별칭 (Path Alias)

`@/components`, `@/lib/utils` 등의 경로 별칭이 `tsconfig.json`에 이미 설정되어 있습니다.

## 참고 자료

- [shadcn/ui 공식 문서](https://ui.shadcn.com)
- [컴포넌트 목록](https://ui.shadcn.com/docs/components)
