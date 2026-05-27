# 이사핏 배포 가이드

## Netlify

1. GitHub 저장소를 Netlify에 연결합니다.
2. Build command는 `npm run build`로 설정합니다.
3. Publish directory는 `dist`로 설정합니다.
4. 배포 후 실제 URL을 `index.html`의 canonical URL과 README에 반영합니다.

## Vercel

1. Vercel에서 저장소를 import합니다.
2. Framework Preset은 Vite로 선택합니다.
3. Build command는 `npm run build`, Output directory는 `dist`로 둡니다.

## 배포 후 체크리스트

- Google Search Console 등록
- AdSense 사이트 추가 및 승인
- 자동 광고 또는 직접 광고 단위 연결
- SNS 공유 이미지 확인
- 모바일 첫 화면에서 폼이 보이는지 확인
