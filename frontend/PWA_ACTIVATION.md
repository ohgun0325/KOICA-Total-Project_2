# PWA 활성화 가이드

개발 모드에서 PWA를 활성화하는 방법입니다.

## 방법 1: PowerShell에서 환경 변수 설정 (권장)

PowerShell에서 다음 명령어를 실행하세요:

```powershell
$env:ENABLE_PWA="true"; pnpm dev
```

또는 한 줄로:

```powershell
$env:ENABLE_PWA="true"; pnpm dev --webpack
```

## 방법 2: CMD에서 환경 변수 설정

CMD(명령 프롬프트)에서 다음 명령어를 실행하세요:

```cmd
set ENABLE_PWA=true && pnpm dev
```

## 방법 3: package.json 스크립트 사용

`package.json`에 이미 `dev:pwa` 스크립트가 있습니다. 하지만 Windows 환경 변수 설정이 필요합니다.

PowerShell에서:
```powershell
$env:ENABLE_PWA="true"; pnpm run dev:pwa
```

## 방법 4: .env 파일 사용 (영구 설정)

프로젝트 루트에 `.env.local` 파일을 생성하고 다음을 추가:

```
ENABLE_PWA=true
```

그런 다음 `pnpm dev`를 실행하세요.

## 방법 5: 개발 모드에서 항상 활성화 (권장하지 않음)

`next.config.js`에서 다음 줄을 수정:

```js
// 변경 전
disable: process.env.NODE_ENV === 'development' && process.env.ENABLE_PWA !== 'true',

// 변경 후 (개발 모드에서 항상 활성화)
disable: false,
```

⚠️ **주의**: 개발 모드에서 PWA를 항상 활성화하면 성능이 저하될 수 있습니다.

## 프로덕션 빌드

프로덕션 빌드에서는 자동으로 PWA가 활성화됩니다:

```bash
pnpm build
pnpm start
```

## 확인 방법

PWA가 활성화되면 브라우저 콘솔에서 Service Worker가 등록된 것을 확인할 수 있습니다.
