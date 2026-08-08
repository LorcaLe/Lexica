// One-time migration: assigns every existing vocabulary entry (saved
// before the "owner" field existed) to a single user, chosen by email.
//
// Usage:
//   node scripts/migrateOwner.js your@email.com
//
// Run this once, after that user has registered through POST /api/auth/register.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import Vocabulary from '../models/Vocabulary.js';
import mongoose from 'mongoose';

const directory = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(directory, '..', '.env') });

const email = process.argv[2];
if (!email) {
  console.error('Usage: node scripts/migrateOwner.js <email>');
  process.exit(1);
}

await connectDatabase();

const user = await User.findOne({ email: email.toLowerCase() });
if (!user) {
  console.error(`No user found with email "${email}". Register that account first.`);
  await mongoose.disconnect();
  process.exit(1);
}

const result = await Vocabulary.updateMany(
  { owner: { $exists: false } },
  { $set: { owner: user._id } },
);

console.log(`Assigned ${result.modifiedCount} existing word(s) to ${user.email}.`);
await mongoose.disconnect();
