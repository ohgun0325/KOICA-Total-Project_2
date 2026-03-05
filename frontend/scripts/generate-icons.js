// 간단한 아이콘 생성 스크립트
// Node.js와 canvas를 사용하여 아이콘 생성
// 또는 온라인 도구를 사용하여 icon.svg를 PNG로 변환하세요

console.log(`
아이콘 파일 생성 방법:

1. 온라인 변환 도구 사용:
   - https://convertio.co/kr/svg-png/ 또는
   - https://cloudconvert.com/svg-to-png
   - icon.svg를 업로드하여 192x192와 512x512 크기로 변환
   - 변환된 파일을 public 폴더에 저장:
     - icon-192x192.png
     - icon-512x512.png

2. 또는 간단한 PNG 아이콘을 직접 만들기:
   - 검은 배경에 흰색 "L" 글자가 있는 192x192, 512x512 PNG 파일
   - public 폴더에 저장

3. 임시 해결책:
   - favicon.ico를 복사하여 icon-192x192.png, icon-512x512.png로 사용
`);
