// 일기(Diary) 데이터 구조 정의
const mongoose = require('mongoose');

// 선택할 수 있는 기분 목록 (화면의 선택 상자에서도 사용)
const MOODS = ['😊 좋음', '😐 보통', '😢 슬픔', '😡 화남', '😴 피곤'];

const diarySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, '제목을 입력하세요.'],
      trim: true,
      maxlength: [100, '제목은 100자 이내로 입력하세요.']
    },
    content: {
      type: String,
      required: [true, '내용을 입력하세요.'],
      trim: true
    },
    mood: {
      type: String,
      enum: MOODS,
      default: MOODS[1]
    }
  },
  {
    // createdAt(작성일), updatedAt(수정일)을 자동으로 기록
    timestamps: true
  }
);

// 서버리스 환경에서 모델이 중복 등록되지 않도록 처리
const Diary = mongoose.models.Diary || mongoose.model('Diary', diarySchema);

module.exports = Diary;
module.exports.MOODS = MOODS;
