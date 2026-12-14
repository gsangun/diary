// Vercel 서버리스 함수 진입점
// app.listen() 없이 Express 앱을 내보내기만 하면 Vercel이 요청을 전달해 줍니다.
const app = require('../app');

module.exports = app;
