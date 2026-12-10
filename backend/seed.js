const fs = require('fs');
const path = require('path');
const Chapter = require('./models/Chapter');
const Quiz = require('./models/Quiz');

const DATA_DIR = path.join(__dirname, 'data', 'chapters');
const FORBIDDEN_CHARS = new RegExp("[" + String.fromCharCode(0x2014, 0x2013, 0x2022) + "]");
const EMOJI_RE = /\p{Extended_Pictographic}/u;

function fail(file, message) {
  throw new Error(`${file}: ${message}`);
}

function validateChapter(data, file) {
  if (!data || typeof data !== 'object') fail(file, 'objet JSON attendu.');
  if (!/^\d{2}$/.test(data.number || '')) fail(file, 'champ number invalide.');
  if (!data.slug || typeof data.slug !== 'string') fail(file, 'champ slug manquant.');
  if (!data.title || typeof data.title !== 'string') fail(file, 'champ title manquant.');
  if (!data.description || typeof data.description !== 'string') {
    fail(file, 'champ description manquant.');
  }
  if (!Array.isArray(data.quizzes) || data.quizzes.length !== 2) {
    fail(file, 'deux épreuves sont attendues.');
  }

  const seenPrompts = new Set();

  for (const quiz of data.quizzes) {
    if (!quiz.code || typeof quiz.code !== 'string') fail(file, 'code d’épreuve manquant.');
    if (!quiz.title || typeof quiz.title !== 'string') fail(file, 'titre d’épreuve manquant.');
    if (!Array.isArray(quiz.questions) || quiz.questions.length !== 20) {
      fail(file, `${quiz.code}: 20 questions sont attendues.`);
    }

    for (let index = 0; index < quiz.questions.length; index += 1) {
      const question = quiz.questions[index];
      const label = `${file} ${quiz.code} question ${index + 1}`;
      if (!question || typeof question !== 'object') fail(label, 'question invalide.');
      if (!question.prompt || typeof question.prompt !== 'string') {
        fail(label, 'énoncé manquant.');
      }
      if (!Array.isArray(question.options) || question.options.length !== 4) {
        fail(label, 'quatre options sont attendues.');
      }
      if (question.options.some((option) => typeof option !== 'string' || !option.trim())) {
        fail(label, 'option vide.');
      }
      if (
        !Number.isInteger(question.correctIndex) ||
        question.correctIndex < 0 ||
        question.correctIndex > 3
      ) {
        fail(label, 'correctIndex invalide.');
      }
      if (!question.explanation || question.explanation.trim().length < 40) {
        fail(label, 'justification trop courte.');
      }

      const serialized = JSON.stringify(question);
      if (FORBIDDEN_CHARS.test(serialized)) {
        fail(label, 'tiret long ou puce interdit.');
      }
      if (EMOJI_RE.test(serialized)) {
        fail(label, 'emoji interdit.');
      }

      const key = question.prompt.trim().toLowerCase();
      if (seenPrompts.has(key)) fail(label, 'question en double.');
      seenPrompts.add(key);
    }
  }
}

function loadChapterFiles() {
  if (!fs.existsSync(DATA_DIR)) {
    throw new Error(`Dossier de contenu introuvable: ${DATA_DIR}`);
  }
  const files = fs
    .readdirSync(DATA_DIR)
    .filter((file) => /^ch\d{2}\.json$/.test(file))
    .sort();

  if (files.length === 0) {
    throw new Error('Aucun fichier de chapitre trouvé.');
  }

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), 'utf8').replace(/^﻿/, '');
    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      throw new Error(`${file}: JSON invalide (${err.message}).`);
    }
    validateChapter(data, file);
    return { file, data };
  });
}

async function seedChapters({ quiet = false } = {}) {
  const files = loadChapterFiles();
  const seenChapterSlugs = new Set();
  const seenQuizCodes = new Set();
  let chapterCount = 0;
  let quizCount = 0;
  let questionCount = 0;

  for (const { file, data } of files) {
    if (seenChapterSlugs.has(data.slug)) fail(file, 'slug de chapitre en double.');
    seenChapterSlugs.add(data.slug);

    const chapter = await Chapter.findOneAndUpdate(
      { slug: data.slug },
      {
        $set: {
          number: data.number,
          title: data.title,
          description: data.description,
          order: Number.parseInt(data.number, 10),
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
    chapterCount += 1;

    for (let index = 0; index < data.quizzes.length; index += 1) {
      const quiz = data.quizzes[index];
      if (seenQuizCodes.has(quiz.code)) fail(file, `code d’épreuve en double: ${quiz.code}.`);
      seenQuizCodes.add(quiz.code);

      await Quiz.findOneAndUpdate(
        { code: quiz.code },
        {
          $set: {
            chapter: chapter._id,
            title: quiz.title,
            order: index + 1,
            questionCount: quiz.questions.length,
            questions: quiz.questions,
          },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true, runValidators: true }
      );
      quizCount += 1;
      questionCount += quiz.questions.length;
    }
  }

  if (!quiet) {
    console.log(
      `[seed] ${chapterCount} chapitres, ${quizCount} épreuves et ${questionCount} questions synchronisés.`
    );
  }

  return { chapters: chapterCount, quizzes: quizCount, questions: questionCount };
}

async function seedIfEmpty() {
  const existing = await Quiz.countDocuments();
  if (existing > 0) {
    return { skipped: true, quizzes: existing };
  }
  return seedChapters();
}

module.exports = { seedChapters, seedIfEmpty };
