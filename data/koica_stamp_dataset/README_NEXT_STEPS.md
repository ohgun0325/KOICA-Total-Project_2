# 라벨링 다음 단계: YOLO 학습 → API 적용

## 1. 검증용 라벨 확인 (val)

- `images/val/` 에 있는 이미지마다 **같은 이름의 .txt** 가 `labels/val/` 에 있어야 합니다.
- 없으면 LabelImg 로 val 이미지도 라벨링하거나, train 에 있던 같은 파일명이면 `labels/train/이름.txt` 를 `labels/val/이름.txt` 로 복사하세요.

예: `images/val/키르기스스탄_PMC_부분__직인_제출서류__p0000.png`  
→ `labels/val/키르기스스탄_PMC_부분__직인_제출서류__p0000.txt` 필요

---

## 2. YOLO 학습 실행

프로젝트 루트에서 아래 중 하나로 실행합니다.

### A. Ultralytics CLI (권장)

```bash
# 가상환경 활성화 (예: torch313)
conda activate torch313

# 학습 (GPU 사용 시 device=0, CPU면 device=cpu)
yolo detect train data=data/koica_stamp_dataset/data.yaml model=yolov8n.pt epochs=100 batch=16 imgsz=640 project=runs/detect name=stamp_detector
```

### B. 스크립트로 실행

```bash
python scripts/train_stamp_detector.py
```

학습이 끝나면 `runs/detect/stamp_detector/weights/best.pt` (또는 `runs/detect/runs/detect/stamp_detector/weights/best.pt`) 에 저장됩니다.

---

## 3. 학습된 모델을 API 에 사용하도록 복사

인감 검출 API 는 `models/stamp_detector/best.pt` 를 읽습니다. 학습 결과를 그 위치로 복사하세요.

```bash
# Windows (PowerShell)
mkdir -Force models\stamp_detector
copy runs\detect\stamp_detector\weights\best.pt models\stamp_detector\best.pt

# 또는 학습 결과가 runs/detect/runs/detect/stamp_detector/ 에 있다면
copy runs\detect\runs\detect\stamp_detector\weights\best.pt models\stamp_detector\best.pt
```

---

## 4. API 동작 확인

서버를 재시작한 뒤, PDF 또는 PNG 를 업로드해서 인감 검출이 되는지 확인합니다.

```bash
python run.py
# 브라우저: 입찰서류 관리 AI 페이지 → 파일 업로드 → "인감 유무 확인" 버튼
# 또는 curl: curl -X POST http://localhost:8000/api/v1/detect -F "file=@경로/파일.pdf"
```

---

## 요약 순서

1. **labels/val** 에 val 이미지에 대응하는 .txt 있는지 확인  
2. **YOLO 학습** 실행 (`yolo detect train ...` 또는 `python scripts/train_stamp_detector.py`)  
3. **best.pt** 를 `models/stamp_detector/best.pt` 로 복사  
4. 서버 재시작 후 **인감 유무 확인**으로 테스트  
