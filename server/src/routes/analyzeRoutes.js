import { Router } from 'express';
import { analyzeContract } from '../controllers/analyzeController.js';
import { requireAuth } from '../middlewares/auth.js';

const router = Router();

router.post('/', requireAuth, analyzeContract);

export default router;