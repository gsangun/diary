# 📔 나의 일기장

Express + MongoDB(Mongoose) + EJS로 만든 일기장 웹 애플리케이션입니다. Vercel에 배포합니다.

- 배포 주소: https://(내-프로젝트).vercel.app
- 주요 기능: 일기 목록(최신순) · 쓰기 · 상세 보기 · 수정 · 삭제(확인 창)
- 일기 항목: 제목, 내용, 기분, 작성일, 수정일

## 폴더 구조

```
diary-app/
├── api/
│   └── index.js        # Vercel 서버리스 함수 진입점
├── lib/
│   └── db.js           # MongoDB 연결 (연결 캐싱)
├── models/
│   └── Diary.js        # 일기 스키마
├── routes/
│   └── diaries.js      # CRUD 라우터
├── views/              # EJS 화면
│   ├── partials/ (header, footer, form)
│   ├── index.ejs  new.ejs  show.ejs  edit.ejs  error.ejs
├── public/css/style.css
├── app.js              # Express 앱 설정
├── server.js           # 로컬 실행용
├── vercel.json         # Vercel 설정
├── .env.example        # 환경 변수 이름만 적은 예시
├── .gitignore
└── package.json
```

## 라우트

| 메서드 | 주소 | 기능 |
|---|---|---|
| GET | `/` | 일기 목록 |
| GET | `/diaries/new` | 작성 화면 |
| POST | `/diaries` | 작성 처리 |
| GET | `/diaries/:id` | 상세 보기 |
| GET | `/diaries/:id/edit` | 수정 화면 |
| POST | `/diaries/:id/edit` | 수정 처리 |
| POST | `/diaries/:id/delete` | 삭제 처리 |

---

## 1. MongoDB Atlas 설정

1. https://www.mongodb.com/cloud/atlas 가입 → **Create** → 무료(M0/Free) 클러스터 생성
2. **Database Access** → Add New Database User → 아이디·비밀번호 생성 (비밀번호에 `@ : / ?` 같은 특수문자는 피하기)
3. **Network Access** → Add IP Address → **Allow Access from Anywhere (0.0.0.0/0)**
   (Vercel은 접속 IP가 고정되어 있지 않아서 필요)
4. **Database → Connect → Drivers** → 연결 문자열 복사
   ```
   mongodb+srv://<아이디>:<비밀번호>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
5. `<비밀번호>` 자리에 실제 비밀번호를 넣고, `.net/` 뒤에 DB 이름(`diary`)을 붙입니다.
   ```
   mongodb+srv://아이디:비밀번호@cluster0.xxxxx.mongodb.net/diary?retryWrites=true&w=majority
   ```

## 2. 로컬 실행

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

`.env` 파일을 열어 `MONGODB_URI=` 뒤에 위의 연결 문자열을 붙여 넣습니다.

```bash
npm start                 # 또는 npm run dev (파일 수정 시 자동 재시작)
```

브라우저에서 http://localhost:3000 에 접속해 쓰기 → 목록 → 수정 → 삭제를 확인합니다.

## 3. GitHub에 올리기

GitHub에서 새 저장소(예: `diary-app`)를 **README 없이** 만든 뒤:

```bash
git init
git add .
git status                # ⚠️ .env 가 목록에 없는지 꼭 확인!
git commit -m "일기장 프로젝트 완성"
git branch -M main
git remote add origin https://github.com/<내아이디>/diary-app.git
git push -u origin main
```

## 4. Vercel 배포

1. https://vercel.com 에 GitHub 계정으로 로그인
2. **Add New… → Project** → `diary-app` 저장소 **Import**
3. Framework Preset: **Other** (그대로 두기)
4. **Environment Variables** 펼치기 → Key: `MONGODB_URI`, Value: 연결 문자열 입력 → Add
5. **Deploy** 클릭 → 완료 후 나오는 `https://….vercel.app` 주소로 접속해 동작 확인

> 배포 후 환경 변수를 추가·수정했다면 **Deployments → 최신 배포 ⋯ → Redeploy** 를 해야 적용됩니다.

### Vercel에서 Express가 동작하는 원리

- `api/index.js` 가 Express 앱을 **내보내기만** 하면 Vercel이 서버리스 함수로 실행합니다. (`app.listen()` 은 로컬용 `server.js` 에서만 사용)
- `vercel.json` 의 `rewrites` 가 모든 주소를 `/api` 함수로 보냅니다. `public/` 의 CSS는 Vercel이 먼저 정적 파일로 제공합니다.
- `includeFiles: "views/**"` 로 EJS 화면 파일을 함수에 함께 포함시킵니다.
- `lib/db.js` 는 연결을 `global` 에 저장해, 같은 함수 인스턴스가 다시 호출될 때 연결을 재사용합니다.

## 5. 자주 나는 오류

| 증상 | 원인 | 해결 |
|---|---|---|
| 배포 주소에서 "서버 오류"(500) | `MONGODB_URI` 미등록 | Vercel → Settings → Environment Variables 등록 후 Redeploy |
| Logs에 `MongooseServerSelectionError` | Atlas가 접속 차단 | Network Access에 `0.0.0.0/0` 추가 |
| Logs에 `bad auth : authentication failed` | 아이디/비밀번호 오류 | Database Access에서 비밀번호 재설정 후 환경 변수 수정 |
| `Failed to lookup view "index"` | views 폴더 누락 | `vercel.json` 의 `includeFiles` 확인, 폴더 이름 대소문자 확인 |
| `Cannot find module 'ejs'` | 의존성 누락 | `package.json` 의 dependencies에 ejs가 있는지 확인 |
| CSS가 안 나옴 | 경로 오류 | 파일이 `public/css/style.css` 에 있는지 확인 |
| 404 NOT_FOUND (Vercel 화면) | vercel.json 누락 | 저장소 최상위에 `vercel.json` 이 있는지 확인 |

오류 내용은 Vercel 프로젝트 → **Logs** 탭에서 확인할 수 있습니다.

## 6. 커밋 전 보안 체크리스트

- [ ] `.gitignore` 에 `.env` 가 들어 있다
- [ ] `git status` 결과에 `.env` 가 보이지 않는다
- [ ] 코드 어디에도 `mongodb+srv://` 로 시작하는 주소가 없다
  ```bash
  git grep -n "mongodb+srv"     # 아무것도 안 나와야 정상 (README의 예시 제외)
  ```
- [ ] `.env.example` 에는 키 이름만 있고 값은 비어 있다
- [ ] DB 주소는 Vercel 환경 변수에만 등록했다

> 실수로 DB 주소를 GitHub에 올렸다면, 파일만 지워서는 커밋 기록에 남아 있습니다.
> **Atlas에서 DB 사용자 비밀번호를 즉시 변경**하고, 새 주소를 `.env` 와 Vercel 환경 변수에 다시 넣으세요.
