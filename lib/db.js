// MongoDB 연결 모듈
// Vercel 같은 서버리스 환경에서는 요청이 올 때마다 함수가 실행될 수 있어서,
// 매번 새로 연결하면 연결 수가 폭증합니다.
// 그래서 한 번 만든 연결을 global 객체에 저장(캐싱)해 두고 재사용합니다.
const mongoose = require('mongoose');

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

async function connectDB() {
  // 이미 연결되어 있으면 그대로 사용
  if (cached.conn) return cached.conn;

  // 접속 주소는 코드에 직접 쓰지 않고 환경 변수에서만 읽습니다.
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI 환경 변수가 설정되지 않았습니다. (.env 또는 Vercel 환경 변수 확인)');
  }

  // 연결 중이 아니면 새로 연결 시작
  if (!cached.promise) {
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,          // 연결 전에 쿼리를 쌓아두지 않음
      serverSelectionTimeoutMS: 10000 // 10초 안에 연결 못 하면 오류
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (err) {
    cached.promise = null; // 실패하면 다음 요청 때 다시 시도
    throw err;
  }
  return cached.conn;
}

module.exports = connectDB;
