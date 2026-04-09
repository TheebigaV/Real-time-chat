import { useCallback } from 'react';
import { useChatStore } from '../store/chatStore';
import { sendMessageToAPI, getMessagesAPI } from '../services/api';

export function useChat() {
  const { addMessage, currentUser, otherUser, setMessages } = useChatStore();

  const sendMessage = useCallback(async (content: string) => {
    if (!currentUser || !otherUser) return;

    try {
      await sendMessageToAPI(currentUser.uid, otherUser.uid, content);
      // Message will be added via socket
    } catch (error) {
      console.error('Failed to send message:', error);
      throw error;
    }
  }, [currentUser, otherUser]);

  const loadMessages = useCallback(async () => {
    if (!currentUser || !otherUser) return;

    try {
      const response = await getMessagesAPI(otherUser.uid);
      setMessages(response.messages.map((msg: any) => ({
        id: msg._id,
        senderId: msg.senderId,
        receiverId: msg.receiverId,
        content: msg.content,
        createdAt: msg.createdAt
      })));
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  }, [currentUser, otherUser, setMessages]);

  return { sendMessage, loadMessages };
}
