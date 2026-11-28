# IFPMIC 핸드북

전자·컴퓨터공학 배경의 신입 엔지니어를 위한 한국어 교재. Charger, Fuel Gauge, MUIC, PDIC의 기능 관계를 먼저 읽고 각 장 끝에서 제조사 원문의 핀과 블록을 대조한다.

## 로컬에서 열기

Node.js 24에서 `npm ci` 후 `npm run dev`를 실행하고 개발 서버의 `/IFPMIC/` 경로를 연다. `npm run build`는 Pagefind 검색 인덱스를 포함한 정적 결과를 `dist/`에 생성한다.

## 편집과 배포

첫 화면은 `src/pages/index.astro`, 장별 원고는 `src/content/docs/guide/`, 기능 관계도는 `public/figures/`에 있다. 정적 그림에는 제품별 원문 위치를 본문 캡션·대응표와 함께 제공한다. 집필·검토 기준은 [프로젝트 계획](docs/project-plan.md)을 따른다.

GitHub Pages의 빌드 소스를 **GitHub Actions**로 설정하면 main에 반영된 변경을 Pages 워크플로가 빌드하고 배포한다. 프로젝트의 기본 경로는 `/IFPMIC/`다.
