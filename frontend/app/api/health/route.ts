import { NextResponse } from "next/server";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function GET() {
  try {
    // 타임아웃 설정: 10초
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    const res = await fetch(`${API_BASE_URL}/health`, {
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
      },
      // Next.js 서버리스 환경에서 HTTP 요청 허용
      cache: "no-store",
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorText = await res.text().catch(() => res.statusText);
      console.error(`Health check failed: ${res.status} - ${errorText}`);
      return NextResponse.json(
        {
          error: "Health check failed",
          status: res.status,
          detail: errorText,
        },
        { status: res.status },
      );
    }

    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);
    const isTimeout = errorMessage.includes("aborted") || errorMessage.includes("timeout");

    console.error("Health proxy error:", {
      message: errorMessage,
      isTimeout,
      apiUrl: API_BASE_URL,
      errorType: error instanceof Error ? error.constructor.name : typeof error,
    });

    return NextResponse.json(
      {
        error: "Backend health check unreachable",
        detail: isTimeout
          ? "Connection timeout (10s)"
          : errorMessage,
        apiUrl: API_BASE_URL,
      },
      { status: 502 },
    );
  }
}


