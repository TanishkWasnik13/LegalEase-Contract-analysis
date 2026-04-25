import { Router } from 'express';
import { getCurrentUser, login, loginWithGoogle, register } from '../controllers/authController.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/google', loginWithGoogle);
router.get('/me', requireAuth, getCurrentUser);

export default router;

