const router = require('express').Router();
const mongoose = require('mongoose');
const Chapter = require('../models/Chapter');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const { optionalAuth } = require('../middleware/auth');

function round1(value) {
  return Math.round(value * 10) / 10;
}

async function buildChapters(userId, filter = {}) {
  const chapters = await Chapter.find(filter).sort({ order: 1 }).lean();
  if (chapters.length === 0) return [];

  const chapterIds = chapters.map((chapter) => chapter._id);
  const quizzes = await Quiz.find({ chapter: { $in: chapterIds } })
    .sort({ order: 1 })
    .select('chapter code title questionCount order')
    .lean();

  const statsByQuiz = new Map();
  if (userId) {
    const stats = await Attempt.aggregate([
      {
        $match: {
          user: new mongoose.Types.ObjectId(userId),
          chapter: { $in: chapterIds },
        },
      },
      {
        $group: {
          _id: '$quiz',
          best: { $max: '$percentage' },
          attempts: { $sum: 1 },
          lastAttemptAt: { $max: '$createdAt' },
        },
      },
    ]);
    for (const item of stats) {
      statsByQuiz.set(item._id.toString(), item);
    }
  }

  return chapters.map((chapter) => {
    const chapterQuizzes = quizzes
      .filter((quiz) => quiz.chapter.toString() === chapter._id.toString())
      .map((quiz) => {
        const stat = statsByQuiz.get(quiz._id.toString());
        return {
          id: quiz._id.toString(),
          code: quiz.code,
          title: quiz.title,
          questionCount: quiz.questionCount,
          bestScore: stat ? round1(stat.best) : null,
          attemptCount: stat ? stat.attempts : 0,
          lastAttemptAt: stat ? stat.lastAttemptAt : null,
        };
      });

    const attemptedQuizzes = chapterQuizzes.filter((quiz) => quiz.attemptCount > 0);
    const averageBest = attemptedQuizzes.length
      ? round1(
          attemptedQuizzes.reduce((sum, quiz) => sum + quiz.bestScore, 0) /
            attemptedQuizzes.length
        )
      : null;

    return {
      id: chapter._id.toString(),
      number: chapter.number,
      slug: chapter.slug,
      title: chapter.title,
      description: chapter.description,
      quizCount: chapterQuizzes.length,
      questionCount: chapterQuizzes.reduce((sum, quiz) => sum + quiz.questionCount, 0),
      completedQuizzes: attemptedQuizzes.length,
      bestScore: averageBest,
      quizzes: chapterQuizzes,
    };
  });
}

router.get('/', optionalAuth, async (req, res) => {
  const chapters = await buildChapters(req.userId);
  return res.json({ chapters });
});

router.get('/:slug', optionalAuth, async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const chapters = await buildChapters(req.userId, { slug });
  if (chapters.length === 0) {
    return res.status(404).json({ message: 'Chapitre introuvable.' });
  }
  return res.json({ chapter: chapters[0] });
});

module.exports = router;
