# aim-mock-lab
AIM 모의실습 | AIMtoLUV 에임투럽 교육용 쇼핑몰과 마케팅 측정 실습

## 1차 실습 · 상품별 주소와 검색 등록

- 이 저장소를 복제하고 **Settings → Pages**에서 `main` 브랜치의 루트를 게시합니다.
- `config.js`의 `siteUrl`과 `gtmId`를 본인 환경에 맞게 설정합니다. GTM ID를 비우면 외부 태그 요청이 발생하지 않습니다. 실습 모드, 동의 배너, UX 장치 설정은 이후 차수에 적용합니다.
- 복제본에서는 아래 원본 주소를 본인의 GitHub Pages 공개 주소로 바꿉니다. 끝의 슬래시를 유지합니다. 정적 HTML의 canonical과 XML·TXT 주소를 브라우저 스크립트와 별개로 크롤러가 읽으므로 전체 검색·바꾸기로 함께 적용합니다.
  - 원본 `https://minalisa2826.github.io/aim-mock-lab/`
  - 대상 `index.html`, `products/*.html`, `404.html`, `sitemap.xml`, `robots.txt`, `config.js`
- Search Console에서 프로젝트 URL을 **URL 접두어**로 추가합니다. HTML 태그 방식이면 발급받은 메타 태그를 `index.html`의 `<head>` 주석 바로 아래에 붙입니다. 인증 요청이 첫 HTML 응답에서 태그를 확인하므로 정적 문서에 넣습니다.
- Search Console의 **Sitemaps**에서 프로젝트의 `sitemap.xml`을 제출하고, 상품 URL을 **URL 검사**에 넣습니다. `/저장소명/robots.txt`는 실습용 파일이며 도메인 최상위 `/robots.txt`에서만 크롤링 규칙이 적용됩니다.
- 상품별 랜딩 주소 예시는 `https://minalisa2826.github.io/aim-mock-lab/products/h01.html`입니다. 파일 경로와 같은 `.html` 주소를 사용합니다.
