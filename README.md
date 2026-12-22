# Studio Archive — Android 앱 허브

Google Play 정식 출시 전, 테스트 중인 안드로이드 앱(APK)을 GitHub Pages에서 깔끔하게 소개하고 배포하기 위한 정적 웹페이지 템플릿입니다.

## 파일 구성

- `index.html` — 페이지 구조
- `styles.css` — 디자인 토큰(`:root`) 및 라이트/다크 모드 스타일
- `app.js` — `apps.json` 로딩, 카테고리 자동 추출, 실시간 검색(`/` 또는 `⌘K`), 상세 슬라이드오버 시트
- `apps.json` — 앱 목록과 메타데이터를 관리하는 중앙 데이터 파일 (현재 예시 데이터 포함)

## GitHub Pages 배포 방법

1. GitHub에서 새 저장소(예: `app-hub`)를 만듭니다.
2. 이 폴더의 파일(`index.html`, `styles.css`, `app.js`, `apps.json`, `README.md`)을 저장소 루트에 업로드(또는 push)합니다.
3. 저장소 **Settings → Pages**에서 **Source**를 `Deploy from a branch`, 브랜치를 `main` / `/ (root)`로 선택하고 저장합니다.
4. 배포 완료 후 `https://<YOUR_USERNAME>.github.io/<REPO_NAME>/` 주소로 접속할 수 있습니다.

## 앱 추가·수정 방법

`apps.json`의 `apps` 배열에 아래 형식으로 항목을 추가하거나 수정합니다.

```json
{
  "id": "my-app",
  "name": "앱 이름",
  "category": "유틸리티",
  "tagline": "한 줄 소개 문장",
  "description": "상세 설명",
  "version": "0.1.0",
  "releaseDate": "2026-12-22",
  "size": "12.0 MB",
  "minAndroid": "Android 9+",
  "status": "베타 테스트",
  "featured": false,
  "accentColor": "#0071E3",
  "icon": "default",
  "highlights": ["핵심 기능 1", "핵심 기능 2"],
  "releaseNotes": [
    {
      "version": "0.1.0",
      "date": "2026-12-22",
      "changes": ["최초 테스트 빌드 공개"]
    }
  ],
  "downloadUrl": "https://github.com/YOUR_USERNAME/my-app/releases/latest",
  "repoUrl": "https://github.com/YOUR_USERNAME/my-app"
}
```

- `icon` 값은 `app.js`의 `ICONS` 객체에 정의된 이름(`path`, `lines`, `home`, `exchange`, `timer`, `default`)을 사용합니다.
- `featured: true`로 설정된 첫 번째 앱이 상단 대표 영역(Featured Spotlight)에 표시됩니다.
- `hub.isSampleData`를 `false`로 바꾸면 상단의 예시 데이터 안내 문구가 자동으로 숨겨집니다.
- `hub.githubUrl`을 본인의 GitHub 주소로 교체하세요.
