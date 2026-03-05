# OCR 데이터셋

## 폴더 구조 (검증 완료)

```
data/ocr_data/
├── train/
│   ├── origin/stock/   # 학습용 이미지 (*.png) 1601장
│   └── label/stock/    # 학습용 라벨 (*.json) 1601개
├── val/
│   ├── origin/stock/   # 검증용 이미지 (*.png) 200장
│   └── label/stock/   # 검증용 라벨 (*.json) 200개
├── validate_ocr_data.py  # 검증 스크립트
└── README.md
```

- **이미지–라벨 쌍**: 동일한 stem 이름 (`IMG_OCR_6_F_0001219` → `IMG_OCR_6_F_0001219.png` / `IMG_OCR_6_F_0001219.json`)으로 1:1 매칭됨.
- **검증 결과**: 오류 없음. OCR 모델 훈련에 사용 가능.

---

## 라벨 JSON 형식

- **파일**: 이미지와 같은 이름의 `.json` (예: `IMG_OCR_6_F_0001219.json`).
- **주요 키**:
  - `Images`: `width`, `height`, `identifier`(파일 stem과 일치 권장).
  - `bbox`: 텍스트 영역 배열. 각 요소:
    - `data`: 해당 영역의 **정답 텍스트**.
    - `data_type`: 0(한글 등), 2(숫자), 3(숫자·문자 혼합 등).
    - `x`: [x1, x2, x3, x4] (4꼭짓점).
    - `y`: [y1, y2, y3, y4] (4꼭짓점).

예시 (한 개 bbox):

```json
{
  "Images": { "width": 2481, "height": 3508, "identifier": "IMG_OCR_6_F_0001219" },
  "bbox": [
    {
      "data": "배지희",
      "data_type": 0,
      "id": 1,
      "x": [1087, 1087, 1213, 1213],
      "y": [647, 705, 647, 705]
    }
  ]
}
```

- bbox는 **사각형**이면 `[좌상x, 좌상x, 우하x, 우하x]`, `[좌상y, 좌하y, 우상y, 우하y]` 형태로도 사용됨.
- **Detection**: `x`, `y` 4점으로 폴리곤/박스 사용.
- **Recognition**: bbox로 크롭한 패치와 `data`를 글자 정답으로 사용.

---

## 훈련 시 참고 사항

1. **프레임워크별 변환**
   - **EasyOCR**: 커스텀 학습을 공식 지원하지 않음. 이 데이터는 평가·파인튜닝용 변환 스크립트가 필요할 수 있음.
   - **Detection 전용 (CRAFT, DBNet 등)**: bbox 4점 → 해당 프레임워크 포맷(예: 4점 좌표 리스트)으로 변환.
   - **Recognition 전용**: bbox로 크롭한 이미지 + `data` 텍스트를 한 쌍으로 해서 인식 모델 학습 포맷으로 변환.

2. **이미지 크기**
   - 예시: 2481×3508. 메모리/배치 크기에 맞게 리사이즈 또는 타일 분할 후 사용하는 것을 권장.

3. **검증 재실행**
   - 구조·쌍·JSON 형식 재검증:  
     `python data/ocr_data/validate_ocr_data.py`

---

## EasyOCR Recognition 훈련 진행 순서

EasyOCR은 **Recognition(글자 인식)** 만 별도 학습 가능합니다. (Detection은 미학습)

1. **데이터 변환** (bbox 크롭 + gt 파일)
   ```bash
   python data/ocr_data/prepare_recognition_data.py
   ```
   - 출력: `data/ocr_data/recognition_crops/` (train/val 크롭 이미지 + `train_gt.txt`, `val_gt.txt`)
   - 첫 실행 시 이미지 수에 따라 수 분 소요될 수 있음.

2. **LMDB 생성**  
   - [deep-text-recognition-benchmark](https://github.com/clovaai/deep-text-recognition-benchmark) 저장소의 `create_lmdb_dataset.py` 사용.
   - 상세: **`docs/EASYOCR_TRAINING.md`** 참고.

3. **Recognition 모델 학습**  
   - 동일 저장소의 `train.py`로 학습 후, 필요 시 EasyOCR 커스텀 모델로 활용.

자세한 단계는 **`docs/EASYOCR_TRAINING.md`** 를 참고하세요.

---

## 요약

| 항목           | 상태 |
|----------------|------|
| 폴더 구조      | OK   |
| train 이미지/라벨 수 | 1601 / 1601 |
| val 이미지/라벨 수   | 200 / 200   |
| 이미지–라벨 1:1 매칭 | OK   |
| JSON 구조 및 bbox 형식 | OK   |

**결론: 현재 구조와 라벨 형식은 OCR 모델 훈련에 사용해도 됩니다.**  
사용할 프레임워크에 맞춰 bbox/텍스트만 해당 포맷으로 변환하면 됩니다.
