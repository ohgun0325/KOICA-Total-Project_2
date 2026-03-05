# 인감도장 YOLO 라벨링 가이드

## 1. 라벨 파일 규칙

- **이미지**: `images/train/이름.png` 또는 `images/val/이름.png`
- **라벨**: `labels/train/이름.txt` 또는 `labels/val/이름.txt`  
  → **파일 이름(확장자 제외)이 이미지와 동일**해야 합니다.

예:
- `images/train/키르기스스탄_PMC_부분__직인_제출서류__p0000.png`  
  → `labels/train/키르기스스탄_PMC_부분__직인_제출서류__p0000.txt`
- `images/val/PMC_docs.png`  
  → `labels/val/PMC_docs.txt`

---

## 2. YOLO 라벨 형식 (한 줄에 객체 하나)

각 `.txt` 파일은 **한 줄에 인감 하나**씩 다음 형식으로 적습니다.

```
class_id x_center y_center width height
```

- **class_id**: 클래스 번호 (0~4, 아래 표 참고)
- **x_center, y_center**: 박스 중심 좌표 (이미지 기준 **0~1 정규화**)
- **width, height**: 박스 가로·세로 크기 (0~1 정규화)

즉, 픽셀 좌표가 아니라 **이미지 너비·높이로 나눈 비율**로 씁니다.

### 클래스 번호 (data.yaml 과 동일)

| class_id | 클래스명 |
|----------|----------|
| 0 | postec |
| 1 | idino |
| 2 | redi |
| 3 | KCA |
| 4 | sungshin |

---

## 3. 드래그로 박스 그리는 프로그램 (라벨링 도구)

아래 중 하나를 쓰면 **마우스로 인감 영역을 드래그해 박스를 그리면**, 해당 형식의 `.txt`를 만들어 줍니다.

### A. LabelImg (로컬 설치)

- **다운로드**: https://github.com/HumanSignal/labelImg (또는 `pip install labelImg`)
- **실행**: `labelImg` 후 상단에서 이미지 폴더·저장 폴더 지정
- **포맷**: 저장 형식을 **YOLO**로 선택
- **클래스**: `data/koica_stamp_dataset/labels/train/classes.txt` 내용을 그대로 쓰거나,  
  LabelImg 안에서 클래스 이름을 **postec, idino, redi, KCA, sungshin** 5개로 등록

**경로 설정 예 (LabelImg)**  
- Open Dir: `data/koica_stamp_dataset/images/train`  
- Save Dir: `data/koica_stamp_dataset/labels/train`  
- 저장 형식: YOLO

### B. Roboflow (웹)

- **사이트**: https://roboflow.com
- 프로젝트 생성 → 이미지 업로드 → **Bounding Box**로 인감 드래그
- 클래스: postec, idino, redi, KCA, sungshin 생성 후 할당
- Export 시 **YOLO v8** 형식 선택 후 다운로드 → 받은 `labels/` 내용을  
  `data/koica_stamp_dataset/labels/train` 또는 `labels/val`에 맞춰 복사

### C. CVAT (웹 / 자체 설치)

- **사이트**: https://app.cvat.ai 또는 자체 설치
- 프로젝트 → Task 생성 → 이미지 업로드 → **Rectangle** 도구로 인감 영역 드래그
- 라벨 이름을 위 5개 클래스와 맞춘 뒤, Export → **YOLO 1.1** 등 YOLO 포맷으로 내보내기

---

## 4. 작업 순서 요약

1. **이미지 폴더 열기**  
   `data/koica_stamp_dataset/images/train` (또는 `images/val`)
2. **라벨 저장 폴더 지정**  
   `data/koica_stamp_dataset/labels/train` (또는 `labels/val`)
3. **저장 형식**  
   YOLO (한 줄: `class_id x_center y_center width height`, 정규화 0~1)
4. **클래스**  
   postec(0), idino(1), redi(2), KCA(3), sungshin(4) 중 해당 인감에 맞게 선택
5. **저장**  
   도구가 `이미지이름.txt`를 **labels/train** 또는 **labels/val**에 저장하는지 확인  
   (파일 이름이 이미지와 같아야 학습 시 매칭됩니다.)

---

## 5. 기존 예시 (PMC_docs.txt)

`labels/train/PMC_docs.txt` 내용 예시:

```
0 0.838764 0.652364 0.093258 0.061296
1 0.836517 0.708406 0.091011 0.054291
2 0.846067 0.758319 0.107865 0.061296
3 0.842135 0.818301 0.091011 0.062172
4 0.832022 0.878284 0.082022 0.056042
```

→ PMC_docs.png 에서 인감 5개를 위 클래스 순서로 라벨한 것입니다.  
새 이미지(예: 키르기스스탄_PMC_부분__직인_제출서류__p0000.png)도 같은 방식으로  
`키르기스스탄_PMC_부분__직인_제출서류__p0000.txt` 에 한 줄에 하나씩 적으면 됩니다.
