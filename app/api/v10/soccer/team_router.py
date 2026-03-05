"""Soccer Team 라우터 - JSONL 파일 업로드 및 처리

팀(teams) 데이터를 JSONL 파일로 업로드하고 처리합니다.
"""

import asyncio
import json
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, File, Form, HTTPException, Query, UploadFile
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from app.domain.soccer.hub.orchestrators.player_orchestrator import PlayerStrategyType
from app.domain.soccer.hub.orchestrators.team_orchestrator import TeamOrchestrator
from app.domain.soccer.repositories.team_repository import MissingStadiumError
from app.domain.soccer.services.team_embedding_service import index_team_embeddings

router = APIRouter(
    prefix="/api/v10/class/soccer/team",
    tags=["soccer-team"],
)


class UploadResponse(BaseModel):
    """업로드 응답 모델 + (향후) 전략/처리 결과 요약.

    현재는 미리보기만 제공하며, 전략/처리 필드는 기본값으로 채워집니다.
    """

    success: bool
    message: str
    type: str
    file_name: str
    preview: List[Dict[str, Any]]  # 첫 5행 미리보기
    total_rows: int
    # 전략/처리 메타데이터 (player_router 와 동일한 스키마 유지)
    strategy: PlayerStrategyType
    strategy_confidence: float = 0.0
    handler: str  # "policy" 또는 "rule_based"
    result: Optional[Dict[str, Any]] = None


@router.post("/upload")
async def upload_team_jsonl(
    file: UploadFile = File(..., description="업로드할 JSONL 파일"),
    type: str = Form(..., description="파일 타입 (teams 고정 또는 식별용 값)"),
    file_name: str = Form(None, description="파일 이름"),
) -> UploadResponse:
    """팀 JSONL 파일을 업로드하고 첫 5행을 반환합니다.

    일단은 파일 파싱 및 미리보기까지만 처리하고,
    실제 DB 적재/전략 패턴 연동은 이후 단계에서 확장합니다.
    """
    try:
        # 파일 확장자 검증
        filename = file.filename or ""
        if not filename.endswith((".jsonl", ".json")):
            raise HTTPException(
                status_code=400,
                detail="JSONL 또는 JSON 파일만 업로드할 수 있습니다.",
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

        # 팀 업로드 파이프라인 오케스트레이션 (규칙 기반 고정)
        orchestrator = TeamOrchestrator()
        decision, result = await orchestrator.route_teams(
            records=all_records,
            data_type=type,
            file_name=file_name or filename,
        )

        return UploadResponse(
            success=True,
            message="team 파일이 성공적으로 업로드되었습니다.",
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
    except MissingStadiumError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"team 파일 처리 중 오류 발생: {str(e)}",
        )


@router.post("/index-embeddings")
async def run_index_embeddings(
    limit: Optional[int] = Query(None, description="최대 처리 개수 (미지정 시 전체)"),
):
    """team 테이블을 읽어 검색용 텍스트→임베딩→team_embedding에 저장 (RAG/의미 검색 인덱싱)."""
    loop = asyncio.get_running_loop()
    result = await loop.run_in_executor(
        None,
        lambda: index_team_embeddings(limit=limit),
    )
    if result.get("errors"):
        raise HTTPException(
            status_code=500,
            detail=result.get("message", "인덱싱 실패") + " " + "; ".join(result["errors"]),
        )
    return result


@router.get("/health")
async def health_check():
    """헬스 체크 엔드포인트"""
    return {"status": "ok", "service": "soccer-team-router"}

