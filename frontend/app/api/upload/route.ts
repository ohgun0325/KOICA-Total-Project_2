import { NextRequest, NextResponse } from 'next/server';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';

/**
 * 파일 업로드 API 엔드포인트
 * multipart/form-data로 받은 파일을 백엔드로 전송
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const type = formData.get('type') as string; // players, teams, stadium, schedule
    const fileName = formData.get('fileName') as string;

    if (!file) {
      return NextResponse.json(
        { error: '파일이 제공되지 않았습니다.' },
        { status: 400 }
      );
    }

    // 백엔드로 파일 전송을 위한 FormData 생성
    const backendFormData = new FormData();
    backendFormData.append('file', file);
    if (type) backendFormData.append('type', type);
    if (fileName) backendFormData.append('file_name', fileName);

    // type별 백엔드 업로드 경로 (teams -> team, players -> player 등)
    const pathByType: Record<string, string> = {
      players: 'player',
      teams: 'team',
      stadium: 'stadium',
      schedule: 'schedule',
    };
    const path = pathByType[type] ?? 'player';
    const uploadUrl = `${API_BASE_URL}/api/v10/class/soccer/${path}/upload`;

    const response = await fetch(uploadUrl, {
      method: 'POST',
      body: backendFormData,
    });

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ detail: response.statusText }));

      console.error(`Upload request failed: ${response.status}`, errorData);

      return NextResponse.json(
        {
          error: '파일 업로드 실패',
          status: response.status,
          detail: errorData.detail ?? errorData.message ?? null,
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json({
      success: true,
      message: '파일이 성공적으로 업로드되었습니다.',
      data,
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : String(error);

    console.error('Upload proxy error:', {
      message: errorMessage,
      apiUrl: API_BASE_URL,
      errorType: error instanceof Error ? error.constructor.name : typeof error,
    });

    return NextResponse.json(
      {
        error: '백엔드 업로드 API에 연결할 수 없습니다.',
        detail: errorMessage,
        apiUrl: API_BASE_URL,
      },
      { status: 502 }
    );
  }
}
