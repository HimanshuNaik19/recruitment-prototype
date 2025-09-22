import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { getMe, updateMe } from '../controllers/profileController.js';

const router = Router();

router.get('/', requireAuth, getMe);
router.put('/', requireAuth, updateMe);

router.get('/me', requireAuth, (req, res) => res.redirect(307, '/api/profile'));
router.put('/me', requireAuth, (req, res) => res.redirect(307, '/api/profile'));

export default router;
