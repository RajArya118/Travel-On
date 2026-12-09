import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { env } from '../config/env.js';
import { runSeed } from './seed.js';

export async function seedTravelData() {
  return runSeed();
}

const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('seed/seedTravelData.ts');

if (isDirectRun) {
  connectDatabase(env.MONGODB_URI)
    .then(() => seedTravelData())
    .then((counts) => {
      console.log(
        `Seeded ${counts.destinations} destinations, ${counts.tours} tours, and ${counts.hotels} hotels.`
      );
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
