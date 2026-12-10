const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const { seedChapters } = require('../seed');

async function main() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI est absente du fichier .env.');
  }

  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 20000,
  });
  console.log('[seed] Connecté à MongoDB.');

  const result = await seedChapters();
  console.log(
    `[seed] Terminé: ${result.chapters} chapitres, ${result.quizzes} épreuves, ${result.questions} questions.`
  );
}

main()
  .catch((err) => {
    console.error('[seed] Échec:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
