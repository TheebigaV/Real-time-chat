import { Router } from 'express';
import { verifyToken, getUsers } from '../controllers/auth.controller';

const router = Router();

// GET /api/auth/verify — verify Firebase ID token
router.post('/verify', verifyToken);

// GET /api/auth/users — get all registered users
router.get('/users', getUsers);

export default router;