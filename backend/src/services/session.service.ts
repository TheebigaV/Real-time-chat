import { Message } from './ai.service';
import crypto from 'crypto';

// In-memory store — swap with Redis or MongoDB in production
const sessions = new Map<string, Message[]>();

// Max messages to keep per session (prevents context window overflow)
const MAX_HISTORY = parseInt(process.env.MAX_HISTORY || '50', 10);

export class SessionService {
  createSessionId(userId: string): string {
    return `${userId}-${crypto.randomBytes(8).toString('hex')}`;
  }

  async getHistory(sessionId: string): Promise<Message[]> {
    return sessions.get(sessionId) ?? [];
  }

  async saveHistory(sessionId: string, history: Message[]): Promise<void> {
    // Trim to last MAX_HISTORY messages to avoid blowing up context window
    const trimmed = history.slice(-MAX_HISTORY);
    sessions.set(sessionId, trimmed);
  }

  async clearHistory(sessionId: string): Promise<void> {
    sessions.delete(sessionId);
  }

  async getAllSessions(userId: string): Promise<string[]> {
    return Array.from(sessions.keys()).filter((key) => key.startsWith(userId));
  }

  // Utility: count active sessions
  getSessionCount(): number {
    return sessions.size;
  }
}