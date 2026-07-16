import path from 'node:path'; 
import { fileURLToPath } from 'node:url'; 
import dotenv from 'dotenv'; 
import express from 'express'; 
import cors from 'cors'; 
import morgan from 'morgan';
import { connectDatabase } from './config/db.js'; 
import vocabularyRoutes from './routes/vocabularyRoutes.js'; 
import { errorHandler } from './middleware/errorHandler.js';

const directory = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(directory, '.env') });

const app = express();
 
app.use(cors()); 
app.use(express.json()); 
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' })); 
app.use('/api/vocabulary', vocabularyRoutes); app.use(errorHandler);

connectDatabase().then(() => app.listen(process.env.PORT || 5000, () => console.log('API running on port 5000'))).catch((err) => { console.error('Database connection failed:', err.message); process.exit(1); });
