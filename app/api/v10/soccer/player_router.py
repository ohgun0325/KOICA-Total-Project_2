"""Soccer Player 라우터 - JSONL 파일 업로드 및 처리

선수 데이터를 JSONL 파일로 업로드하고 처리합니다.
"""

import asyncio
import json
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from pydantic import BaseModel

from app.domain.soccer.hub.orchestrators.player_orchestrator import (
    PlayerOrchestrator,
    PlayerStrategyType,
)
from app.domain.soccer.repositories.player_repository import MissingTeamError
from app.domain.soccer.services.player_embedding_service import index_player_embeddings
from app.api.shared.redis import (
    enqueue_embedding_job,
    get_embedding_job_status,
    update_embedding_job_status,
    check_redis_token_valid,
)

router = APIRouter(prefix="/api/v10/class/soccer/player", tags=["soccer-player"])


class UploadResponse(BaseModel):
    """업로드 응답 모델 + 선택된 전략/처리 결과 요약."""

    success: bool
    message: str
    type: str
    file_name: str
    preview: List[Dict[str, Any]]  # 첫 5행 미리보기
    total_rows: int
    # 전략/처리 메타데이터
    strategy: PlayerStrategyType
    strategy_confidence: float = 0.0
    handler: str  # "policy" 또는 "rule_based"
    result: Optional[Dict[str, Any]] = None


@router.post("/upload")
async def upload_jsonl(
    file: UploadFile = File(..., description="업로드할 JSONL 파일"),
    type: str = Form(..., description="파일 타입 (players, teams, stadium, schedule)"),
    file_name: str = Form(None, description="파일 이름"),
) -> UploadResponse:
    """JSONL 파일을 업로드하고 첫 5행을 반환

    Args:
        file: 업로드할 JSONL 파일
        type: 파일 타입 (players, teams, stadium, schedule)
        file_name: 파일 이름 (선택사항)

    Returns:
        UploadResponse: 업로드 결과 및 첫 5행 미리보기
    """
    try:
        # 파일 확장자 검증
        filename = file.filename or ""
        if not filename.endswith((".jsonl", ".json")):
            raise HTTPException(
                status_code=400,
                detail="JSONL 또는 JSON 파일만 업로드할 수 있습니다."
            )

        # 파일 내용 읽기
        content = await file.read()
        file_content = content.decode("utf-8")

        # JSONL 파싱 (전체 레코드 + 첫 5행 미리보기 구성)
        lines = file_content.strip().split("\n")
        all_records: List[Dict[str, Any]] = []
        preview_records: List[Dict[str, Any]] = []

        for line_num, line in enumerate(lines, start=1):
            stripped = line.strip()
            if not stripped:
                continue

            try:
                obj = json.loads(stripped)
            except json.JSONDecodeError as e:
                raise HTTPException(
                    status_code=400,
                    detail=f"라인 {line_num}에서 JSON 파싱 오류: {str(e)}",
                )

            if isinstance(obj, dict):
                all_records.append(obj)
                if len(preview_records) < 5:
                    preview_records.append(obj)

        total_rows = len(all_records)

        # 전략 선택 및 처리 실행 (GoF 전략 패턴)
        orchestrator = PlayerOrchestrator()
        decision, result = await orchestrator.route_players(
            records=all_records,
            data_type=type,
            file_name=file_name or filename,
        )

        return UploadResponse(
            success=True,
            message=f"{type} 파일이 성공적으로 업로드되었습니다.",
            type=type,
            file_name=file_name or filename,
            preview=preview_records,
            total_rows=total_rows,
            strategy=decision.strategy,
            strategy_confidence=decision.confidence,
            handler=result.get("mode", decision.strategy.value),
            result=result,
        )

    except HTTPException:
        raise
    except MissingTeamError as e:
        # ERD 상 로딩 순서(stadium -> team -> player -> schedule)를 어긴 경우
        # 400 Bad Request 로 명확히 안내한다.
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"파일 처리 중 오류 발생: {str(e)}"
        )


def _run_index_embeddings(
    limit: Optional[int] = None,
    add: bool = False,
) -> Dict[str, Any]:
    """동기 인덱싱 실행 (executor에서 호출). add=True면 기존 데이터 유지하고 미존재 선수만 추가."""
    return index_player_embeddings(limit=limit, add=add)


@router.get("/index-embeddings")
async def get_index_embeddings(
    limit: Optional[int] = Query(None, description="최대 처리 인원 (미지정 시 전체)"),
    add: bool = Query(False, description="True면 기존 데이터 유지, 미존재 선수만 추가"),
):
    """GET: player 테이블을 읽어 임베딩→players_embeddings에 저장 (RAG/의미 검색 인덱싱)."""
    loop = asyncio.get_running_loop()
    result = await loop.run_in_executor(
        None,
        lambda: _run_index_embeddings(limit=limit, add=add),
    )
    if result.get("errors"):
        raise HTTPException(
            status_code=500,
            detail=result.get("message", "인덱싱 실패") + " " + "; ".join(result["errors"]),
        )
    return result


@router.post("/index-embeddings")
async def run_index_embeddings(
    limit: Optional[int] = Query(None, description="최대 처리 인원 (미지정 시 전체)"),
    add: bool = Query(False, description="True면 기존 데이터 유지, 미존재 선수만 추가"),
):
    """POST: player 테이블을 읽어 검색용 텍스트→임베딩→players_embeddings에 저장 (RAG/의미 검색 인덱싱)."""
    loop = asyncio.get_running_loop()
    result = await loop.run_in_executor(
        None,
        lambda: _run_index_embeddings(limit=limit, add=add),
    )
    if result.get("errors"):
        raise HTTPException(
            status_code=500,
            detail=result.get("message", "인덱싱 실패") + " " + "; ".join(result["errors"]),
        )
    return result


@router.post("/embedding/batch")
async def start_embedding_batch(
    limit: Optional[int] = Query(None, description="최대 처리 건수 (None이면 전체)"),
    add: bool = Query(False, description="True면 기존 데이터 유지, 미존재 선수만 추가"),
):
    """BullMQ 트리거로 임베딩 배치 작업 시작.

    Upstash Redis 토큰이 유효한 동안 임베딩 작업을 큐에 추가하고,
    BullMQ Worker(Node)가 이 큐를 폴링해 백엔드 라우터에 임베딩 명령을 재요청하는 구조.
    """
    # Redis 토큰 유효성 확인
    if not check_redis_token_valid():
        raise HTTPException(
            status_code=503,
            detail="Upstash Redis 연결 실패. UPSTASH_REDIS_REST_TOKEN 확인 필요.",
        )

    import uuid
    job_id = f"player-embedding-{uuid.uuid4().hex[:8]}"

    # BullMQ 큐에 작업 추가
    enqueue_embedding_job(
        domain="soccer",
        entity_type="player",
        job_id=job_id,
        limit=limit,
        add=add,
    )

    return {
        "success": True,
        "message": "임베딩 배치 작업이 큐에 추가되었습니다.",
        "job_id": job_id,
        "queue": "bull:embedding-jobs",
    }


@router.get("/embedding/status/{job_id}")
async def get_embedding_status(job_id: str):
    """임베딩 작업 상태 조회."""
    status = get_embedding_job_status(job_id)
    if status is None:
        raise HTTPException(status_code=404, detail="작업을 찾을 수 없습니다.")
    return {"job_id": job_id, "status": status}


@router.post("/embedding/execute")
async def execute_embedding_from_queue(
    job_id: str = Query(..., description="BullMQ에서 전달받은 작업 ID"),
    limit: Optional[int] = Query(None, description="최대 처리 건수"),
    add: bool = Query(False, description="True면 기존 데이터 유지, 미존재 선수만 추가"),
):
    """BullMQ Worker가 호출하는 실제 임베딩 실행 엔드포인트.

    BullMQ Worker(Node)가 큐에서 job을 꺼내 이 엔드포인트를 호출하면,
    백엔드가 실제 임베딩을 수행하고 결과를 반환한다.
    """
    # Redis 토큰 유효성 재확인
    if not check_redis_token_valid():
        update_embedding_job_status(job_id, "failed")
        raise HTTPException(
            status_code=503,
            detail="Upstash Redis 토큰 만료 또는 연결 실패.",
        )

    # 작업 상태를 running으로 변경
    update_embedding_job_status(job_id, "running")

    try:
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(
            None,
            lambda: _run_index_embeddings(limit=limit, add=add),
        )

        if result.get("errors"):
            update_embedding_job_status(job_id, "failed", ttl_seconds=7200)
            return {
                "job_id": job_id,
                "status": "failed",
                "result": result,
            }

        update_embedding_job_status(job_id, "completed", ttl_seconds=7200)
        return {
            "job_id": job_id,
            "status": "completed",
            "result": result,
        }
    except Exception as e:
        update_embedding_job_status(job_id, "failed", ttl_seconds=7200)
        raise HTTPException(
            status_code=500,
            detail=f"임베딩 실행 중 오류: {str(e)}",
        )


@router.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {"status": "ok", "service": "soccer-player-router"}
