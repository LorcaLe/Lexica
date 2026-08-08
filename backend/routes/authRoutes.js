import { Router } from 'express';
import * as controller from '../controllers/authController.js';
import { validateRegister, validateLogin } from '../middleware/validateAuth.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', validateRegister, controller.register);
router.post('/login', validateLogin, controller.login);
router.get('/me', requireAuth, controller.me);

export default router;
