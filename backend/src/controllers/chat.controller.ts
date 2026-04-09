import { Request, Response } from 'express';
import { MessageModel } from '../models/Message';
import { UserModel } from '../models/User';
import { AuthRequest } from '../middleware/auth';

// POST /api/chat/send — send message to another user
export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { receiverId, content } = req.body;
    const senderId = req.user?.uid;

    if (!senderId || !receiverId || !content) {
      res.status(400).json({ error: 'Sender, receiver, and content are required' });
      return;
    }

    const message = new MessageModel({ senderId, receiverId, content });
    await message.save();

    res.status(201).json({ message: 'Message sent', messageId: message._id });
  } catch (err) {
    console.error('[sendMessage]', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
};

// GET /api/chat/messages/:otherUserId — get messages between current user and another
export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { otherUserId } = req.params;
    const userId = req.user?.uid;

    if (!userId || !otherUserId) {
      res.status(400).json({ error: 'User IDs are required' });
      return;
    }

    const messages = await MessageModel.find({
      $or: [
        { senderId: userId, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: userId }
      ]
    }).sort({ createdAt: 1 });

    res.json({ messages });
  } catch (err) {
    console.error('[getMessages]', err);
    res.status(500).json({ error: 'Failed to get messages' });
  }
};

// GET /api/chat/conversations — get list of users the current user has messaged
export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user?.uid;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    // Find all messages the user is involved in
    const messages = await MessageModel.find({
      $or: [{ senderId: userId }, { receiverId: userId }]
    }).sort({ createdAt: -1 });

    // Extract unique other users
    const conversationMap = new Map();
    const otherUserIds = new Set<string>();

    messages.forEach(msg => {
      const otherId = msg.senderId === userId ? msg.receiverId : msg.senderId;
      otherUserIds.add(otherId);
      if (!conversationMap.has(otherId)) {
        conversationMap.set(otherId, {
          uid: otherId,
          lastMessage: msg.content,
          timestamp: msg.createdAt
        });
      }
    });

    // Fetch names for these users
    const users = await UserModel.find({ uid: { $in: Array.from(otherUserIds) } }, 'uid name');
    users.forEach(u => {
      if (conversationMap.has(u.uid)) {
        conversationMap.get(u.uid).name = u.name;
      }
    });

    // Add a default Medical Bot if not present
    if (!conversationMap.has('medical-ai-bot')) {
      conversationMap.set('medical-ai-bot', {
        uid: 'medical-ai-bot',
        name: 'Medical Assistant',
        lastMessage: 'Professional healthcare AI',
        timestamp: new Date()
      });
    }

    res.json({ conversations: Array.from(conversationMap.values()) });
  } catch (err) {
    console.error('[getConversations]', err);
    res.status(500).json({ error: 'Failed to get conversations' });
  }
};