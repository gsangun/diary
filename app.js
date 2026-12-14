// Express 앱 설정 (로컬 실행과 Vercel 배포가 함께 사용하는 파일)
// 로컬에서는 .env 파일을 읽고, Vercel에서는 환경 변수 설정 화면의 값을 사용합니다.
require('dotenv').config();

const path = require('path');
const express = require('express');
const connectDB = require('./lib/db');
const diaryRouter = require('./routes/diaries');

const app = express();

// 뷰 엔진(EJS) 설정
// require('ejs')를 직접 연결해야 Vercel 빌드 시 ejs 패키지가 빠지지 않습니다.
app.engine('ejs', require('ejs').__express);
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// 정적 파일(CSS) 제공 - 배포 시에는 Vercel이 public 폴더를 직접 제공
app.use(express.static(path.join(__dirname, 'public')));

// 폼(form)으로 보낸 데이터를 req.body로 읽기
app.use(express.urlencoded({ extended: false }));

// 날짜를 보기 좋게 바꾸는 함수를 모든 화면에서 쓸 수 있게 등록
app.locals.formatDate = (date) =>
  new Date(date).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });

// 모든 요청 전에 DB 연결 확인 (이미 연결돼 있으면 재사용)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

// 일기 라우터 연결
app.use('/', diaryRouter);

// 404 처리
app.use((req, res) => {
  res.status(404).render('error', { title: '찾을 수 없음', message: '요청한 페이지가 없습니다.' });
});

// 오류 처리 (Express 5는 async 함수의 오류도 여기로 자동 전달)
app.use((err, req, res, next) => {
  console.error(err); // Vercel 로그(Logs)에서 확인 가능
  res.status(500).render('error', {
    title: '서버 오류',
    message: '문제가 발생했습니다. 잠시 후 다시 시도해 주세요.'
  });
});

module.exports = app;
