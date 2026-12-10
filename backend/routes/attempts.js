const router = require('express').Router();
const mongoose = require('mongoose');
const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const Chapter = require('../models/Chapter');
const { requireAuth } = require('../middleware/auth');

function round1(value) {
  return Math.round(value * 10) / 10;
}

function mapAttemptSummary(attempt) {
  return {
    id: attempt._id.toString(),
    quiz: attempt.quiz
      ? {
          id: attempt.quiz._id.toString(),
          code: attempt.quiz.code,
          title: attempt.quiz.title,
        }
      : null,
    chapter: attempt.chapter
      ? {
          id: attempt.chapter._id.toString(),
          number: attempt.chapter.number,
          slug: attempt.chapter.slug,
          title: attempt.chapter.title,
        }
      : null,
    score: attempt.score,
    total: attempt.total,
    percentage: attempt.percentage,
    durationSeconds: attempt.durationSeconds,
    createdAt: attempt.createdAt,
  };
}

router.get('/stats', requireAuth, async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.userId);

  const [aggregate] = await Attempt.aggregate([
    { $match: { user: userId } },
    {
      $group: {
        _id: null,
        totalAttempts: { $sum: 1 },
        averageScore: { $avg: '$percentage' },
        bestScore: { $max: '$percentage' },
      },
    },
  ]);

  const [completedQuizzes, totalQuizzes, totalChapters, recent] = await Promise.all([
    Attempt.distinct('quiz', { user: userId }),
    Quiz.countDocuments(),
    Chapter.countDocuments(),
    Attempt.find({ user: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('quiz', 'code title')
      .populate('chapter', 'number slug title')
      .lean(),
  ]);

  return res.json({
    stats: {
      totalAttempts: aggregate ? aggregate.totalAttempts : 0,
      averageScore: aggregate ? round1(aggregate.averageScore) : 0,
      bestScore: aggregate ? round1(aggregate.bestScore) : 0,
      quizzesCompleted: completedQuizzes.length,
      totalQuizzes,
      totalChapters,
    },
    recentAttempts: recent.map(mapAttemptSummary),
  });
});

router.get('/', requireAuth, async (req, res) => {
  const parsedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isInteger(parsedLimit)
    ? Math.min(Math.max(parsedLimit, 1), 200)
    : 100;

  const attempts = await Attempt.find({ user: req.userId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('quiz', 'code title')
    .populate('chapter', 'number slug title')
    .lean();

  return res.json({ attempts: attempts.map(mapAttemptSummary) });
});

router.get('/:id', requireAuth, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'Tentative introuvable.' });
  }

  const attempt = await Attempt.findOne({
    _id: req.params.id,
    user: req.userId,
  })
    .populate('quiz')
    .populate('chapter', 'number slug title')
    .lean();

  if (!attempt) {
    return res.status(404).json({ message: 'Tentative introuvable.' });
  }

  if (!attempt.quiz) {
    return res.status(409).json({
      message: "L'épreuve associée à cette tentative n'est plus disponible.",
    });
  }

  const results = attempt.answers.map((answer, index) => {
    const question = attempt.quiz.questions[index];
    return {
      index,
      prompt: question ? question.prompt : '',
      options: question ? question.options : [],
      selectedIndex: answer.selectedIndex,
      correctIndex: answer.correctIndex,
      isCorrect: answer.isCorrect,
      explanation: question ? question.explanation : '',
    };
  });

  return res.json({
    attempt: {
      ...mapAttemptSummary(attempt),
      quiz: {
        id: attempt.quiz._id.toString(),
        code: attempt.quiz.code,
        title: attempt.quiz.title,
      },
    },
    results,
  });
});

module.exports = router;
