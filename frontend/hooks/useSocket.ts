import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useChatStore } from '../store/chatStore';

let socket: Socket | null = null;

export function useSocket() {
  const { currentUser, otherUser, addMessage, setConnected, conversations, setConversations } = useChatStore();

  useEffect(() => {
    if (!currentUser) return;

    if (!socket) {
      socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://127.0.0.1:5000', {
        transports: ['websocket'],
        reconnection: true
      });
    }

    const onConnect = () => {
      console.log('Connected to chat server');
      setConnected(true);

      // Join personal room for background notifications
      socket?.emit('join-personal', currentUser.uid);

      // If we have an active chat, join that room too
      if (otherUser) {
        socket?.emit('join-chat', { userId: currentUser.uid, otherUserId: otherUser.uid });
      }
    };

    const onNewMessage = (msg: any) => {
      console.log('Received new-message', msg);
      const state = useChatStore.getState();

      // 1. If message is for the currently open chat, add it to the message list
      const isForActiveChat =
        (msg.senderId === state.otherUser?.uid && msg.receiverId === state.currentUser?.uid) ||
        (msg.senderId === state.currentUser?.uid && msg.receiverId === state.otherUser?.uid);

      if (isForActiveChat) {
        const exists = state.messages.some(m =>
          m.id === msg.id ||
          (m.content === msg.content && m.senderId === msg.senderId && Math.abs(new Date(m.createdAt).getTime() - new Date(msg.createdAt).getTime()) < 5000)
        );
        if (!exists) {
          addMessage({
            id: msg.id || msg._id,
            senderId: msg.senderId,
            receiverId: msg.receiverId,
            content: msg.content,
            createdAt: msg.createdAt
          });
        }
      }

      // 2. Update the conversations sidebar regardless of which chat is open
      const otherPersonId = msg.senderId === state.currentUser?.uid ? msg.receiverId : msg.senderId;

      setConversations(state.conversations.map(conv => {
        if (conv.uid === otherPersonId) {
          return {
            ...conv,
            lastMessage: msg.content,
            timestamp: msg.createdAt
          };
        }
        return conv;
      }));

      // 3. Play sound or show notification for incoming messages in background
      if (msg.senderId !== state.currentUser?.uid && !isForActiveChat) {
        // You could add a sound here: new Audio('/notification.mp3').play();
        console.log(`New background message from ${msg.senderId}`);
      }
    };

    socket.on('connect', onConnect);
    socket.on('new-message', onNewMessage);

    // Always rejoin rooms if users change
    if (socket.connected) {
      onConnect();
    }

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
      setConnected(false);
    });

    return () => {
      socket?.off('connect', onConnect);
      socket?.off('new-message', onNewMessage);
    };
  }, [currentUser?.uid, otherUser?.uid, addMessage, setConnected, setConversations]);

  const sendMessage = (content: string) => {
    if (!socket || !socket.connected) {
      console.warn('Socket is not connected');
      return;
    }
    if (!currentUser || !otherUser) return;

    const payload = {
      senderId: currentUser.uid,
      receiverId: otherUser.uid,
      content,
    };

    socket.emit('send-message', payload);
  };

  return { sendMessage };
}
