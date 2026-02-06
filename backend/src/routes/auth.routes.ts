import { Router } from 'express';
import { login, register, refreshToken, logout, getProfile } from '../controllers/auth.controller';
import { authenticateToken } from '../middlewares/auth.middleware';

const router = Router();

// Routes publiques
router.post('/login', login);
router.post('/register', register);
router.post('/refresh', refreshToken);
router.post('/logout', logout);

// Routes protégées
router.get('/profile', authenticateToken, getProfile);

export default router;
