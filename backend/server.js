import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';

const directory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(directory, '.env') });

const app = createApp();

connectDatabase()
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running on port 5000')))
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
