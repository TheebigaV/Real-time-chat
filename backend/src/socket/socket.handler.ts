import { Server, Socket } from 'socket.io';
import { MessageModel } from '../models/Message';
import { AIService } from '../services/ai.service';

const aiService = new AIService();

export const registerSocketHandlers = (io: Server): void => {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Join a personal room for private notifications
    socket.on('join-personal', (userId: string) => {
      socket.join(userId);
      console.log(`[Socket] User ${userId} joined their personal room`);
    });

    // Join a room for a specific chat between two users
    socket.on('join-chat', (data: { otherUserId: string; userId: string }) => {
      const room = [data.userId, data.otherUserId].sort().join('-');
      socket.join(room);
      console.log(`[Socket] User ${data.userId} joined active chat room ${room}`);
    });

    // Send message via socket
    socket.on('send-message', async (data: { senderId: string; receiverId: string; content: string }) => {
      console.log('>>> [Socket] Received send-message event:', data);
      try {
        const userMessage = new MessageModel(data);
        await userMessage.save();

        const messagePayload = {
          id: userMessage._id,
          senderId: data.senderId,
          receiverId: data.receiverId,
          content: data.content,
          createdAt: userMessage.createdAt,
        };

        const room = [data.senderId, data.receiverId].sort().join('-');

        // Emit user message to the active chat room
        io.to(room).emit('new-message', messagePayload);

        // Also emit to receiver's personal room in case they aren't in the active chat room
        io.to(data.receiverId).emit('new-message', messagePayload);

        // If message is for the AI bot, generate a response
        if (data.receiverId === 'medical-ai-bot') {
          // ... AI logic handled below ...
          handleAIResponse(io, data.senderId, data.content);
        }
      } catch (err) {
        console.error('>>> [Socket] Error handling send-message:', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });
};

// Extracted AI logic for clarity
async function handleAIResponse(io: Server, userId: string, userContent: string) {
  console.log('>>> [AI] Bot response sequence triggered');
  try {
    const history = await MessageModel.find({
      $or: [
        { senderId: userId, receiverId: 'medical-ai-bot' },
        { senderId: 'medical-ai-bot', receiverId: userId }
      ]
    })
      .sort({ createdAt: -1 })
      .limit(10);

    const aiHistory: any[] = history.reverse().map(m => ({
      role: (m.senderId === 'medical-ai-bot' ? 'assistant' : 'user'),
      content: m.content
    }));

    const botResponseContent = await aiService.chat(aiHistory);

    const botMessage = new MessageModel({
      senderId: 'medical-ai-bot',
      receiverId: userId,
      content: botResponseContent
    });
    await botMessage.save();

    const messagePayload = {
      id: botMessage._id,
      senderId: 'medical-ai-bot',
      receiverId: userId,
      content: botResponseContent,
      createdAt: botMessage.createdAt,
    };

    const room = [userId, 'medical-ai-bot'].sort().join('-');
    io.to(room).emit('new-message', messagePayload);
    io.to(userId).emit('new-message', messagePayload);

    console.log('>>> [AI] Bot response emitted');
  } catch (aiError) {
    console.error('>>> [AI] Error in bot sequence:', aiError);
  }
}