import { Router } from 'express';
import { sendMessage, getMessages, getConversations } from '../controllers/chat.controller';
import { authMiddleware } from '../middleware/auth';

const router = Router();

// All chat routes are protected
router.use(authMiddleware);

// POST /api/chat/send — send message
router.post('/send', sendMessage);

// GET /api/chat/messages/:otherUserId — get messages with another user
router.get('/messages/:otherUserId', getMessages);

// GET /api/chat/conversations — get recent conversations
router.get('/conversations', getConversations);

export default router;