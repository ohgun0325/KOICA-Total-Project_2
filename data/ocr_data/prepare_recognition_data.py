"""
OCR 데이터 → Recognition 훈련용 데이터 변환

data/ocr_data (origin 이미지 + label JSON) 
  → bbox별 크롭 이미지 + train_gt.txt / val_gt.txt

deep-text-recognition-benchmark 의 create_lmdb_dataset.py 입력 형식:
  gt 파일: 한 줄에 "경로\\t레이블" (탭 구분, UTF-8)
  경로는 inputPath 기준 상대 경로
"""

import json
from pathlib import Path
from PIL import Image

OCR_DATA = Path(__file__).parent
OUTPUT_DIR = OCR_DATA / "recognition_crops"
TRAIN_ORIGIN = OCR_DATA / "train" / "origin" / "stock"
TRAIN_LABEL = OCR_DATA / "train" / "label" / "stock"
VAL_ORIGIN = OCR_DATA / "val" / "origin" / "stock"
VAL_LABEL = OCR_DATA / "val" / "label" / "stock"

# 크롭 최소 크기 (너무 작으면 제외)
MIN_WIDTH = 8
MIN_HEIGHT = 8
# 레이블 최대 길이 (benchmark 기본값 등에 맞춤)
MAX_LABEL_LEN = 100


def load_image(path: Path) -> Image.Image:
    return Image.open(path).convert("RGB")


def crop_from_bbox(img: Image.Image, x_list: list, y_list: list) -> Image.Image:
    """4점 bbox로 이미지 크롭. 사각형이면 min/max로 영역 잘라냄."""
    x_min, x_max = min(x_list), max(x_list)
    y_min, y_max = min(y_list), max(y_list)
    # 1픽셀이라도 있어야 함
    w = max(1, x_max - x_min)
    h = max(1, y_max - y_min)
    return img.crop((x_min, y_min, x_min + w, y_min + h))


def process_split(origin_dir: Path, label_dir: Path, split_name: str) -> list:
    """
    한 split (train/val) 처리.
    크롭 이미지 저장 + gt 줄 목록 반환.
    반환: [(상대경로, 레이블), ...]
    """
    lines = []
    crop_subdir = OUTPUT_DIR / split_name
    crop_subdir.mkdir(parents=True, exist_ok=True)

    json_files = sorted(label_dir.glob("*.json"))
    for jpath in json_files:
        stem = jpath.stem
        img_path = origin_dir / f"{stem}.png"
        if not img_path.exists():
            continue
        try:
            with open(jpath, "r", encoding="utf-8") as f:
                data = json.load(f)
        except Exception:
            continue
        bbox_list = data.get("bbox") or []
        if not bbox_list:
            continue
        try:
            img = load_image(img_path)
        except Exception:
            continue
        for i, item in enumerate(bbox_list):
            if not isinstance(item, dict):
                continue
            text = (item.get("data") or "").strip()
            x = item.get("x")
            y = item.get("y")
            if not text or not isinstance(x, (list, tuple)) or len(x) != 4 or not isinstance(y, (list, tuple)) or len(y) != 4:
                continue
            if len(text) > MAX_LABEL_LEN:
                continue
            try:
                crop = crop_from_bbox(img, list(x), list(y))
            except Exception:
                continue
            if crop.width < MIN_WIDTH or crop.height < MIN_HEIGHT:
                continue
            # 탭/줄바꿈 제거 (gt 파일 형식 깨짐 방지)
            text_clean = text.replace("\t", " ").replace("\n", " ").replace("\r", " ")
            if not text_clean:
                continue
            crop_name = f"{stem}_{i}.png"
            crop_path = crop_subdir / crop_name
            crop.save(crop_path)
            rel_path = f"{split_name}/{crop_name}"
            lines.append((rel_path, text_clean))
    return lines


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

    print("Train split...")
    train_lines = process_split(TRAIN_ORIGIN, TRAIN_LABEL, "train")
    print(f"  Crops: {len(train_lines)}")

    print("Val split...")
    val_lines = process_split(VAL_ORIGIN, VAL_LABEL, "val")
    print(f"  Crops: {len(val_lines)}")

    train_gt = OUTPUT_DIR / "train_gt.txt"
    val_gt = OUTPUT_DIR / "val_gt.txt"
    with open(train_gt, "w", encoding="utf-8") as f:
        for rel, label in train_lines:
            f.write(f"{rel}\t{label}\n")
    with open(val_gt, "w", encoding="utf-8") as f:
        for rel, label in val_lines:
            f.write(f"{rel}\t{label}\n")

    print(f"Wrote {train_gt} ({len(train_lines)} lines)")
    print(f"Wrote {val_gt} ({len(val_lines)} lines)")
    print(f"Crops saved under {OUTPUT_DIR.resolve()}")
    print("\nNext: create LMDB with deep-text-recognition-benchmark:")
    print(f"  python create_lmdb_dataset.py --inputPath {OUTPUT_DIR.resolve()} --gtFile {train_gt} --outputPath <train_lmdb_path>")
    print(f"  python create_lmdb_dataset.py --inputPath {OUTPUT_DIR.resolve()} --gtFile {val_gt} --outputPath <val_lmdb_path>")


if __name__ == "__main__":
    main()
