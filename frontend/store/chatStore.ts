"use client";

import { create } from 'zustand';

export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
}

export interface User {
  uid: string;
  email?: string;
  name?: string;
}

export interface Conversation {
  uid: string;
  name?: string;
  lastMessage?: string;
  timestamp: string | Date;
}

interface ChatState {
  messages: Message[];
  conversations: Conversation[];
  currentUser: User | null;
  otherUser: User | null;
  isConnected: boolean;
  addMessage: (msg: Message) => void;
  setMessages: (msgs: Message[]) => void;
  setConversations: (conversations: Conversation[]) => void;
  setCurrentUser: (user: User | null) => void;
  setOtherUser: (user: User | null) => void;
  setConnected: (status: boolean) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  conversations: [],
  currentUser: null,
  otherUser: null,
  isConnected: false,
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  setMessages: (msgs) => set({ messages: msgs }),
  setConversations: (conversations) => set({ conversations }),
  setCurrentUser: (user) => set({ currentUser: user }),
  setOtherUser: (user) => set({ otherUser: user }),
  setConnected: (status) => set({ isConnected: status }),
  clearChat: () => set({ messages: [], conversations: [], otherUser: null }),
}));
