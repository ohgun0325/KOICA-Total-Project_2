"""
OCR 데이터셋 검증 스크립트
data/ocr_data 구조 및 라벨 형식이 훈련에 적합한지 확인
"""

import json
from pathlib import Path
from typing import List, Tuple

OCR_DATA = Path(__file__).parent
TRAIN_ORIGIN = OCR_DATA / "train" / "origin" / "stock"
TRAIN_LABEL = OCR_DATA / "train" / "label" / "stock"
VAL_ORIGIN = OCR_DATA / "val" / "origin" / "stock"
VAL_LABEL = OCR_DATA / "val" / "label" / "stock"


def validate_split(origin_dir: Path, label_dir: Path, split_name: str) -> Tuple[List, List]:
    """한 개의 split(train/val) 검증. (errors, warnings) 반환."""
    errors = []
    warnings = []
    
    # 1. 디렉터리 존재
    if not origin_dir.is_dir():
        errors.append(f"[{split_name}] origin 폴더 없음: {origin_dir}")
        return errors, warnings
    if not label_dir.is_dir():
        errors.append(f"[{split_name}] label 폴더 없음: {label_dir}")
        return errors, warnings
    
    # 2. 이미지/라벨 파일 목록
    images = {f.stem: f for f in origin_dir.glob("*.png")}
    labels = {f.stem: f for f in label_dir.glob("*.json")}
    
    # 3. 이미지 있음 라벨 없음
    for stem in images:
        if stem not in labels:
            errors.append(f"[{split_name}] 라벨 없음: {stem}.png")
    
    # 4. 라벨 있음 이미지 없음
    for stem in labels:
        if stem not in images:
            errors.append(f"[{split_name}] 이미지 없음: {stem}.json")
    
    # 5. JSON 구조 및 bbox 검증
    for stem, label_path in labels.items():
        try:
            with open(label_path, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception as e:
            errors.append(f"[{split_name}] JSON 로드 실패 {label_path.name}: {e}")
            continue
        
        if "bbox" not in data:
            errors.append(f"[{split_name}] 'bbox' 키 없음: {label_path.name}")
            continue
        
        bbox_list = data["bbox"]
        if not isinstance(bbox_list, list):
            errors.append(f"[{split_name}] bbox가 리스트 아님: {label_path.name}")
            continue
        
        # 이미지 크기 (있으면 검사)
        w, h = None, None
        if "Images" in data:
            w = data["Images"].get("width")
            h = data["Images"].get("height")
            if data["Images"].get("identifier") != stem:
                warnings.append(f"[{split_name}] Images.identifier != 파일명: {label_path.name}")
        
        for i, item in enumerate(bbox_list):
            if not isinstance(item, dict):
                errors.append(f"[{split_name}] bbox[{i}] dict 아님: {label_path.name}")
                continue
            for key in ("data", "x", "y"):
                if key not in item:
                    errors.append(f"[{split_name}] bbox[{i}] '{key}' 없음: {label_path.name}")
            if "x" in item and "y" in item:
                x, y = item["x"], item["y"]
                if not (isinstance(x, list) and len(x) == 4 and isinstance(y, list) and len(y) == 4):
                    errors.append(f"[{split_name}] bbox[{i}] x,y는 길이 4 리스트여야 함: {label_path.name}")
                elif w is not None and h is not None:
                    if max(x) > w or min(x) < 0 or max(y) > h or min(y) < 0:
                        warnings.append(f"[{split_name}] bbox[{i}] 좌표가 이미지 범위 밖 가능성: {label_path.name}")
    
    return errors, warnings


def main():
    print("=" * 60)
    print("OCR 데이터셋 검증")
    print("=" * 60)
    print(f"데이터 루트: {OCR_DATA.resolve()}")
    print()
    
    all_errors = []
    all_warnings = []
    
    for (origin_dir, label_dir, name) in [
        (TRAIN_ORIGIN, TRAIN_LABEL, "train"),
        (VAL_ORIGIN, VAL_LABEL, "val"),
    ]:
        print(f"[{name}] 검사 중...")
        errs, warns = validate_split(origin_dir, label_dir, name)
        all_errors.extend(errs)
        all_warnings.extend(warns)
        
        if not errs and not warns:
            n_img = len(list(origin_dir.glob("*.png")))
            n_lbl = len(list(label_dir.glob("*.json")))
            print(f"  [OK] 이미지 {n_img}개, 라벨 {n_lbl}개, 쌍 일치")
        else:
            for e in errs[:5]:
                print(f"  [ERROR] {e}")
            if len(errs) > 5:
                print(f"  ... 외 {len(errs)-5}건")
            for w in warns[:3]:
                print(f"  [WARN] {w}")
            if len(warns) > 3:
                print(f"  ... 외 {len(warns)-3}건")
        print()
    
    # 요약
    print("=" * 60)
    if not all_errors and not all_warnings:
        print("결과: 문제 없음. OCR 모델 훈련에 사용 가능합니다.")
    elif not all_errors:
        print(f"결과: 경고 {len(all_warnings)}건 (훈련 가능, 필요 시 확인)")
    else:
        print(f"결과: 오류 {len(all_errors)}건, 경고 {len(all_warnings)}건. 오류 수정 후 훈련 권장.")
    print("=" * 60)
    
    return 0 if not all_errors else 1


if __name__ == "__main__":
    exit(main())
