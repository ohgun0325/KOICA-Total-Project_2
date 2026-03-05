// 개발 모드에서 PWA 완전 비활성화 (경고 방지)
const isDev = process.env.NODE_ENV === 'development';
const enablePWA = process.env.ENABLE_PWA === 'true';

// 개발 모드이고 PWA가 활성화되지 않은 경우 PWA 없이 설정
let pwaConfig = {
  dest: 'public',
  register: !isDev || enablePWA,
  skipWaiting: true,
  disable: isDev && !enablePWA,
  // webpack watch 모드에서 중복 호출 방지 (GenerateSW 경고 해결)
  buildExcludes: [/app-manifest\.json$/],
  // 모바일 PWA 최적화 설정 (프로덕션에서만)
  ...(isDev && !enablePWA ? {} : {
    runtimeCaching: [
      {
        urlPattern: /^https?.*/,
        handler: 'NetworkFirst',
        options: {
          cacheName: 'offlineCache',
          expiration: {
            maxEntries: 200,
          },
        },
      },
    ],
  }),
};

const withPWA = require('next-pwa')(pwaConfig);

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // SWC 최소화 활성화 (Next.js 설정)
  swcMinify: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
    // 반응형 디자인: 웹과 모바일을 하나의 컴포넌트로 공유
    // Tailwind CSS의 반응형 브레이크포인트 사용:
    // - sm: 640px (모바일 가로)
    // - md: 768px (태블릿)
    // - lg: 1024px (데스크톱)
    // - xl: 1280px (큰 데스크톱)
    // - 2xl: 1536px (매우 큰 화면)
    NEXT_PUBLIC_RESPONSIVE_MODE: 'unified', // 'unified': 웹/모바일 공유 컴포넌트
  },
  // next-pwa는 webpack 기반이므로 Turbopack과 호환되지 않음
  // 빈 turbopack 설정으로 에러 방지
  turbopack: undefined,
  // 반응형 이미지 최적화 설정
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    formats: ['image/avif', 'image/webp'],
  },
  // 반응형 폰트 최적화
  experimental: {
    // optimizeCss는 critters 모듈이 필요하므로 비활성화
    // optimizeCss: true,
    optimizePackageImports: ['react', 'react-dom'],
  },
  // 웹팩 설정 (반응형 처리를 위한 최적화)
  webpack: (config, { isServer }) => {
    // 클라이언트 사이드 최적화
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
      };
    }
    return config;
  },
  // 헤더 설정 (보안 및 반응형 지원)
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
        ],
      },
    ];
  },
};

module.exports = withPWA(nextConfig);
