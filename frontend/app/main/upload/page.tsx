'use client';

import { useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

interface FileItem {
  id: string;
  name: string;
  file: File;
  status: 'pending' | 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
  preview?: any[]; // 첫 5행 미리보기 데이터
  totalRows?: number; // 전체 행 수
}

type MenuType = 'players' | 'teams' | 'stadium' | 'schedule';

interface MenuConfig {
  id: MenuType;
  label: string;
  icon: string;
}

const MENU_ITEMS: MenuConfig[] = [
  { id: 'players', label: '선수', icon: '⚽' },
  { id: 'teams', label: '팀', icon: '👥' },
  { id: 'stadium', label: '스타디움', icon: '🏟️' },
  { id: 'schedule', label: '스케줄', icon: '📅' },
];

/**
 * 파일 업로드 페이지 컴포넌트
 * - 왼쪽 사이드 메뉴: 선수, 팀, 스타디움, 스케줄
 * - 오른쪽: 선택된 메뉴에 대한 파일 업로드 영역 (드래그앤드롭 통일)
 * - multipart/form-data로 전송
 */
export default function UploadPage() {
  const router = useRouter();
  const [selectedMenu, setSelectedMenu] = useState<MenuType>('players');
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isDraggedOver, setIsDraggedOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isEmbedding, setIsEmbedding] = useState(false);
  const [embeddingMessage, setEmbeddingMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // 파일 추가
  const addFiles = useCallback((fileList: FileList | File[]) => {
    const fileArray = Array.from(fileList);
    const jsonlFiles = fileArray.filter(
      (file) => file.name.endsWith('.jsonl') || file.name.endsWith('.json')
    );

    if (jsonlFiles.length === 0) {
      alert('JSONL 또는 JSON 파일만 업로드할 수 있습니다.');
      return;
    }

    const newFiles: FileItem[] = jsonlFiles.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
      file,
      status: 'pending',
      progress: 0,
    }));

    setFiles((prev) => [...prev, ...newFiles]);
  }, []);

  // 파일 제거
  const removeFile = useCallback((fileId: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
  }, []);

  // 드래그앤드롭 핸들러
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggedOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggedOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDraggedOver(false);

      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles.length > 0) {
        addFiles(droppedFiles);
      }
    },
    [addFiles]
  );

  // 파일 선택 핸들러
  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = e.target.files;
      if (selectedFiles && selectedFiles.length > 0) {
        addFiles(selectedFiles);
      }
      // 파일 입력 초기화
      e.target.value = '';
    },
    [addFiles]
  );

  // 개별 파일 업로드
  const uploadFile = useCallback(async (fileItem: FileItem) => {
    // 파일 상태를 업로드 중으로 변경
    setFiles((prev) =>
      prev.map((f) =>
        f.id === fileItem.id ? { ...f, status: 'uploading', progress: 0 } : f
      )
    );

    try {
      const formData = new FormData();
      formData.append('file', fileItem.file);
      formData.append('type', selectedMenu);
      formData.append('fileName', fileItem.name);

      const xhr = new XMLHttpRequest();

      // 진행률 업데이트
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setFiles((prev) =>
            prev.map((f) => (f.id === fileItem.id ? { ...f, progress } : f))
          );
        }
      });

      // 업로드 완료
      xhr.addEventListener('load', () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            console.log('업로드 성공:', response);

            // 첫 5행 미리보기 데이터 저장
            const previewData = response.data?.preview || response.preview || [];
            const totalRows = response.data?.total_rows || response.total_rows || 0;

            // 첫 5행 미리보기 출력 (콘솔)
            if (previewData.length > 0) {
              console.log(`\n📋 ${fileItem.name} - 첫 5행 미리보기:`);
              console.log('='.repeat(60));
              previewData.forEach((row: any, index: number) => {
                console.log(`\n[${index + 1}행]`, JSON.stringify(row, null, 2));
              });
              console.log('='.repeat(60));
              console.log(`총 ${totalRows}행 중 5행 표시됨\n`);
            }

            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileItem.id
                  ? {
                      ...f,
                      status: 'success',
                      progress: 100,
                      preview: previewData,
                      totalRows: totalRows,
                    }
                  : f
              )
            );
          } catch (e) {
            console.error('응답 파싱 오류:', e);
            setFiles((prev) =>
              prev.map((f) =>
                f.id === fileItem.id ? { ...f, status: 'success', progress: 100 } : f
              )
            );
          }
        } else {
          const errorResponse = xhr.responseText ? JSON.parse(xhr.responseText) : {};
          throw new Error(errorResponse.detail || `업로드 실패: ${xhr.statusText}`);
        }
      });

      // 에러 처리
      xhr.addEventListener('error', () => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === fileItem.id
              ? { ...f, status: 'error', error: '업로드 중 오류 발생' }
              : f
          )
        );
      });

      xhr.open('POST', '/api/upload');
      xhr.send(formData);
    } catch (error) {
      console.error('파일 업로드 오류:', error);
      setFiles((prev) =>
        prev.map((f) =>
          f.id === fileItem.id
            ? { ...f, status: 'error', error: '업로드 중 오류 발생' }
            : f
        )
      );
    }
  }, [selectedMenu]);

  // 모든 파일 업로드
  const uploadAllFiles = useCallback(async () => {
    setIsUploading(true);
    try {
      const uploadPromises: Promise<void>[] = [];

      files.forEach((fileItem) => {
        if (fileItem.status === 'pending' || fileItem.status === 'error') {
          uploadPromises.push(uploadFile(fileItem));
        }
      });

      await Promise.all(uploadPromises);
    } catch (error) {
      console.error('일괄 업로드 오류:', error);
    } finally {
      setIsUploading(false);
    }
  }, [files, uploadFile]);

  // 임베딩 실행 (GET — 백엔드 직접 호출)
  const runEmbedding = useCallback(async () => {
    setIsEmbedding(true);
    setEmbeddingMessage(null);
    try {
      const base =
        process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000';
      const url = `${base}/api/v10/class/soccer/player/index-embeddings`;
      const res = await fetch(url, { method: 'GET' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setEmbeddingMessage(data.detail || `오류: ${res.status}`);
        return;
      }
      setEmbeddingMessage(data.message ?? `인덱싱 완료 (${data.indexed ?? 0}건)`);
    } catch (err) {
      setEmbeddingMessage(err instanceof Error ? err.message : '임베딩 요청 실패');
    } finally {
      setIsEmbedding(false);
    }
  }, []);

  // 메뉴 변경 시 파일 목록 초기화 (선택사항)
  const handleMenuChange = useCallback((menuId: MenuType) => {
    setSelectedMenu(menuId);
    // 메뉴 변경 시 파일 목록을 유지할지 초기화할지 선택
    // setFiles([]); // 초기화하려면 주석 해제
  }, []);

  const selectedMenuConfig = MENU_ITEMS.find((item) => item.id === selectedMenu);
  const hasPendingFiles = files.some(
    (f) => f.status === 'pending' || f.status === 'error'
  );
  const currentMenuFiles = files; // 현재 선택된 메뉴의 파일들

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* 왼쪽 사이드 메뉴 */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        {/* 사이드바 헤더 */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center gap-3 mb-2">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="뒤로가기"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <h2 className="text-lg font-bold">파일 업로드</h2>
          </div>
        </div>

        {/* 메뉴 항목 */}
        <div className="flex-1 p-4 overflow-y-auto">
          <div className="space-y-2">
            {MENU_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => handleMenuChange(item.id)}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-lg transition-colors text-left',
                  selectedMenu === item.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'hover:bg-gray-50 text-gray-700'
                )}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="text-sm font-medium">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* 오른쪽 메인 콘텐츠 영역 */}
      <main className="flex-1 flex flex-col">
        {/* 헤더 */}
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">
                {selectedMenuConfig?.icon} {selectedMenuConfig?.label} 파일 업로드
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                JSONL 또는 JSON 파일을 드래그앤드롭하거나 클릭하여 선택하세요
              </p>
            </div>
            <button
              onClick={uploadAllFiles}
              disabled={!hasPendingFiles || isUploading}
              className={cn(
                'px-4 py-2 rounded-lg',
                'bg-blue-600 text-white',
                'hover:bg-blue-700',
                'disabled:bg-gray-400 disabled:cursor-not-allowed',
                'transition-colors',
                'text-sm font-medium',
                'flex items-center gap-2'
              )}
            >
              {isUploading ? (
                <>
                  <svg
                    className="animate-spin h-4 w-4"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  <span>업로드 중...</span>
                </>
              ) : (
                <span>전체 업로드</span>
              )}
            </button>
          </div>
        </header>

        {/* 메인 콘텐츠 */}
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            {/* 드래그앤드롭 영역 (통일) */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={cn(
                'border-2 border-dashed rounded-lg p-12 text-center transition-colors',
                isDraggedOver
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 hover:border-gray-400 bg-white'
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".jsonl,.json"
                multiple
                onChange={handleFileSelect}
                className="hidden"
              />
              <label
                htmlFor="file-input"
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer flex flex-col items-center gap-4"
              >
                <svg
                  className="h-16 w-16 text-gray-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
                <div>
                  <p className="text-base text-gray-600 font-medium">
                    파일을 드래그하거나 클릭하여 선택
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    JSONL 또는 JSON 파일만 업로드 가능
                  </p>
                </div>
              </label>
            </div>

            {/* 파일 목록 */}
            {currentMenuFiles.length > 0 && (
              <div className="mt-6 space-y-3">
                <h2 className="text-lg font-semibold text-gray-900">
                  업로드 파일 목록 ({currentMenuFiles.length}개)
                </h2>
                {currentMenuFiles.map((fileItem) => (
                  <div
                    key={fileItem.id}
                    className="bg-white border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {fileItem.name}
                        </p>
                        {fileItem.status === 'uploading' && (
                          <div className="mt-2">
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                                style={{ width: `${fileItem.progress}%` }}
                              />
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              {fileItem.progress}%
                            </p>
                          </div>
                        )}
                        {fileItem.status === 'success' && (
                          <div className="mt-2">
                            <p className="text-xs text-green-600">업로드 완료</p>
                            {fileItem.totalRows && (
                              <p className="text-xs text-gray-500 mt-1">
                                총 {fileItem.totalRows}행
                              </p>
                            )}
                          </div>
                        )}
                        {fileItem.status === 'error' && (
                          <p className="text-xs text-red-600 mt-1">
                            {fileItem.error || '업로드 실패'}
                          </p>
                        )}

                        {/* 첫 5행 미리보기 */}
                        {fileItem.status === 'success' && fileItem.preview && fileItem.preview.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="text-xs font-medium text-gray-700 mb-2">
                              📋 첫 5행 미리보기:
                            </p>
                            <div className="space-y-2 max-h-60 overflow-y-auto">
                              {fileItem.preview.map((row: any, index: number) => (
                                <div
                                  key={index}
                                  className="bg-gray-50 rounded p-2 text-xs font-mono"
                                >
                                  <span className="text-gray-500">[{index + 1}]</span>{' '}
                                  <span className="text-gray-800">
                                    {JSON.stringify(row, null, 2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {fileItem.status === 'pending' && (
                          <button
                            onClick={() => uploadFile(fileItem)}
                            className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium"
                          >
                            업로드
                          </button>
                        )}
                        {fileItem.status === 'error' && (
                          <button
                            onClick={() => uploadFile(fileItem)}
                            className="px-3 py-1.5 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors font-medium"
                          >
                            재시도
                          </button>
                        )}
                        {fileItem.status === 'success' && (
                          <div className="flex items-center gap-2">
                            <span className="px-3 py-1.5 text-xs bg-green-100 text-green-700 rounded font-medium">
                              완료
                            </span>
                            {fileItem.preview && fileItem.preview.length > 0 && (
                              <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                                {fileItem.preview.length}행 미리보기
                              </span>
                            )}
                          </div>
                        )}
                        <button
                          onClick={() => removeFile(fileItem.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors rounded hover:bg-red-50"
                          aria-label="파일 제거"
                        >
                          <svg
                            className="h-5 w-5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M6 18L18 6M6 6l12 12"
                            />
                          </svg>
                        </button>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}

            {/* 빈 상태 메시지 */}
            {currentMenuFiles.length === 0 && (
              <div className="mt-6 text-center text-gray-500">
                <p className="text-sm">
                  {selectedMenuConfig?.label} 관련 파일을 업로드해주세요.
                </p>
              </div>
            )}

            {/* 임베딩 버튼 (업로드창 밑) */}
            {selectedMenu === 'players' && (
              <div className="mt-6 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={runEmbedding}
                  disabled={isEmbedding}
                  className={cn(
                    'px-5 py-2.5 rounded-lg text-sm font-medium transition-colors',
                    'bg-emerald-600 text-white hover:bg-emerald-700',
                    'disabled:bg-gray-400 disabled:cursor-not-allowed'
                  )}
                >
                  {isEmbedding ? (
                    <>
                      <span className="inline-block animate-spin mr-2">⏳</span>
                      임베딩 실행 중...
                    </>
                  ) : (
                    '임베딩 실행'
                  )}
                </button>
                {embeddingMessage && (
                  <p className={cn(
                    'text-sm',
                    embeddingMessage.startsWith('오류') ? 'text-red-600' : 'text-gray-600'
                  )}>
                    {embeddingMessage}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
