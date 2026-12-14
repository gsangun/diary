// 로컬 개발용 실행 파일 (npm start)
// Vercel에서는 이 파일 대신 api/index.js가 사용됩니다.
const app = require('./app');

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`일기장 서버 실행 중: http://localhost:${PORT}`);
});
