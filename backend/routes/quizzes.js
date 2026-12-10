const router = require('express').Router();
const mongoose = require('mongoose');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');
const User = require('../models/User');
const { requireAuth } = require('../middleware/auth');
const { logEvent } = require('../services/audit');

function round1(value) {
  return Math.round(value * 10) / 10;
}

function chapterSummary(chapter) {
  if (!chapter) return null;
  return {
    id: chapter._id.toString(),
    number: chapter.number,
    slug: chapter.slug,
    title: chapter.title,
  };
}

router.get('/:id', requireAuth, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'Épreuve introuvable.' });
  }

  const quiz = await Quiz.findById(req.params.id)
    .populate('chapter', 'number slug title')
    .lean();

  if (!quiz) {
    return res.status(404).json({ message: 'Épreuve introuvable.' });
  }

  const [stat] = await Attempt.aggregate([
    {
      $match: {
        user: new mongoose.Types.ObjectId(req.userId),
        quiz: quiz._id,
      },
    },
    {
      $group: {
        _id: null,
        best: { $max: '$percentage' },
        attempts: { $sum: 1 },
      },
    },
  ]);

  return res.json({
    quiz: {
      id: quiz._id.toString(),
      code: quiz.code,
      title: quiz.title,
      chapter: chapterSummary(quiz.chapter),
      questionCount: quiz.questions.length,
      bestScore: stat ? round1(stat.best) : null,
      attemptCount: stat ? stat.attempts : 0,
      questions: quiz.questions.map((question) => ({
        prompt: question.prompt,
        options: question.options,
      })),
    },
  });
});

router.post('/:id/submit', requireAuth, async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(404).json({ message: 'Épreuve introuvable.' });
  }

  const quiz = await Quiz.findById(req.params.id).populate('chapter', 'number slug title');
  if (!quiz) {
    return res.status(404).json({ message: 'Épreuve introuvable.' });
  }

  const { answers } = req.body;
  if (!Array.isArray(answers) || answers.length !== quiz.questions.length) {
    return res.status(400).json({
      message: `Le nombre de réponses doit être égal à ${quiz.questions.length}.`,
    });
  }

  const cleanedAnswers = [];
  for (let index = 0; index < answers.length; index += 1) {
    const value = answers[index];
    const optionCount = quiz.questions[index].options.length;
    if (value === null || value === undefined) {
      cleanedAnswers.push(null);
      continue;
    }
    if (!Number.isInteger(value) || value < 0 || value >= optionCount) {
      return res.status(400).json({
        message: `Réponse invalide à la question ${index + 1}.`,
      });
    }
    cleanedAnswers.push(value);
  }

  const results = quiz.questions.map((question, index) => {
    const selectedIndex = cleanedAnswers[index];
    return {
      index,
      prompt: question.prompt,
      options: question.options,
      selectedIndex,
      correctIndex: question.correctIndex,
      isCorrect: selectedIndex === question.correctIndex,
      explanation: question.explanation,
    };
  });

  const total = results.length;
  const score = results.filter((result) => result.isCorrect).length;
  const percentage = round1((score / total) * 100);

  let durationSeconds = null;
  if (Number.isFinite(req.body.durationSeconds)) {
    durationSeconds = Math.min(Math.max(Math.round(req.body.durationSeconds), 0), 7200);
  }

  const attempt = await Attempt.create({
    user: req.userId,
    quiz: quiz._id,
    chapter: quiz.chapter._id,
    answers: results.map((result) => ({
      selectedIndex: result.selectedIndex,
      correctIndex: result.correctIndex,
      isCorrect: result.isCorrect,
    })),
    score,
    total,
    percentage,
    durationSeconds,
  });

  const user = await User.findById(req.userId).select('email name').lean();

  await logEvent({
    type: 'quiz.submit',
    level: 'info',
    message: `Épreuve ${quiz.code} terminée: ${score}/${total}`,
    req,
    userId: req.userId,
    email: user?.email || null,
    status: 201,
    metadata: {
      name: user?.name || null,
      quizId: quiz._id.toString(),
      code: quiz.code,
      score,
      total,
      percentage,
      durationSeconds,
    },
  });

  return res.status(201).json({
    attemptId: attempt._id.toString(),
    score,
    total,
    percentage,
    quiz: {
      id: quiz._id.toString(),
      code: quiz.code,
      title: quiz.title,
      chapter: chapterSummary(quiz.chapter),
    },
    results,
  });
});

module.exports = router;
