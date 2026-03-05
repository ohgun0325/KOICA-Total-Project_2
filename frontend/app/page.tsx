'use client';

import { useRouter } from 'next/navigation';

export default function Home() {
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center">
      <button
        onClick={() => router.push('/main')}
        className="px-6 py-3 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Main으로 이동
      </button>
    </div>
  );
}
