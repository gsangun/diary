// 일기 CRUD 라우터
// HTML 폼은 GET/POST만 보낼 수 있으므로 수정·삭제도 POST로 처리합니다.
const express = require('express');
const mongoose = require('mongoose');
const Diary = require('../models/Diary');
const { MOODS } = require('../models/Diary');

const router = express.Router();

// 주소에 들어온 id가 올바른 MongoDB ID인지 검사하고 일기를 찾는 함수
async function findDiary(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Diary.findById(id);
}

// 유효성 검사 오류 메시지를 배열로 정리
function getErrors(err) {
  return Object.values(err.errors || {}).map((e) => e.message);
}

// [목록] GET / - 최신순으로 일기 목록 보기
router.get('/', async (req, res) => {
  const diaries = await Diary.find().sort({ createdAt: -1 });
  res.render('index', { title: '나의 일기장', diaries });
});

// [작성 화면] GET /diaries/new
router.get('/diaries/new', (req, res) => {
  res.render('new', { title: '새 일기 쓰기', diary: {}, moods: MOODS, errors: [] });
});

// [작성 처리] POST /diaries
router.post('/diaries', async (req, res) => {
  const { title, content, mood } = req.body;
  try {
    const diary = await Diary.create({ title, content, mood });
    res.redirect(`/diaries/${diary._id}`);
  } catch (err) {
    if (err.name === 'ValidationError') {
      // 입력이 잘못되면 작성 화면을 다시 보여 주며 오류 표시
      return res.status(400).render('new', {
        title: '새 일기 쓰기', diary: req.body, moods: MOODS, errors: getErrors(err)
      });
    }
    throw err;
  }
});

// [상세] GET /diaries/:id
router.get('/diaries/:id', async (req, res) => {
  const diary = await findDiary(req.params.id);
  if (!diary) return res.status(404).render('error', { title: '찾을 수 없음', message: '일기를 찾을 수 없습니다.' });
  res.render('show', { title: diary.title, diary });
});

// [수정 화면] GET /diaries/:id/edit
router.get('/diaries/:id/edit', async (req, res) => {
  const diary = await findDiary(req.params.id);
  if (!diary) return res.status(404).render('error', { title: '찾을 수 없음', message: '일기를 찾을 수 없습니다.' });
  res.render('edit', { title: '일기 수정', diary, moods: MOODS, errors: [] });
});

// [수정 처리] POST /diaries/:id/edit
router.post('/diaries/:id/edit', async (req, res) => {
  const { title, content, mood } = req.body;
  const diary = await findDiary(req.params.id);
  if (!diary) return res.status(404).render('error', { title: '찾을 수 없음', message: '일기를 찾을 수 없습니다.' });

  diary.title = title;
  diary.content = content;
  diary.mood = mood;
  try {
    await diary.save(); // save()는 유효성 검사와 updatedAt 갱신을 함께 처리
    res.redirect(`/diaries/${diary._id}`);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).render('edit', {
        title: '일기 수정', diary: { ...req.body, _id: req.params.id }, moods: MOODS, errors: getErrors(err)
      });
    }
    throw err;
  }
});

// [삭제 처리] POST /diaries/:id/delete
router.post('/diaries/:id/delete', async (req, res) => {
  if (mongoose.isValidObjectId(req.params.id)) {
    await Diary.findByIdAndDelete(req.params.id);
  }
  res.redirect('/');
});

module.exports = router;
