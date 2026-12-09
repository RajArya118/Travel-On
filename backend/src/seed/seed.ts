import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { env } from '../config/env.js';
import { Destination } from '../models/Destination.js';
import { Hotel } from '../models/Hotel.js';
import { Tour } from '../models/Tour.js';
import { User } from '../models/User.js';
import { DESTINATIONS, HOTELS, TOURS } from './seedData.js';

export async function runSeed(): Promise<{
  destinations: number;
  tours: number;
  hotels: number;
}> {
  for (const d of DESTINATIONS) {
    const { id, ...rest } = d;
    await Destination.findOneAndUpdate(
      { slug: id },
      { ...rest, slug: id, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const t of TOURS) {
    const { id, ...rest } = t;
    await Tour.findOneAndUpdate(
      { slug: id },
      { ...rest, slug: id, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  for (const h of HOTELS) {
    const { id, ...rest } = h;
    await Hotel.findOneAndUpdate(
      { slug: id },
      { ...rest, slug: id, isActive: true },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  // Upsert demo member account
  const demoPasswordHash = await bcrypt.hash(env.DEMO_USER_PASSWORD, 10);
  await User.findOneAndUpdate(
    { email: env.DEMO_USER_EMAIL.toLowerCase() },
    {
      name: 'Concierge Guest',
      email: env.DEMO_USER_EMAIL.toLowerCase(),
      passwordHash: demoPasswordHash,
      role: 'user',
      isEmailVerified: true,
      isActive: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  // Upsert env-configured admin account
  const adminPasswordHash = await bcrypt.hash(env.ADMIN_PASSWORD, 10);
  await User.findOneAndUpdate(
    { email: env.ADMIN_EMAIL.toLowerCase() },
    {
      name: 'Wanderlust Admin',
      email: env.ADMIN_EMAIL.toLowerCase(),
      passwordHash: adminPasswordHash,
      role: 'admin',
      isActive: true
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  return {
    destinations: DESTINATIONS.length,
    tours: TOURS.length,
    hotels: HOTELS.length
  };
}

// Execute when run directly as CLI script
const isDirectRun =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  process.argv[1].replace(/\\/g, '/').endsWith('seed/seed.ts');

if (isDirectRun) {
  connectDatabase(env.MONGODB_URI)
    .then(() => runSeed())
    .then((counts) => {
      console.log(
        `Seeded ${counts.destinations} destinations, ${counts.tours} tours, ${counts.hotels} hotels, plus demo & admin accounts.`
      );
      return disconnectDatabase();
    })
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
