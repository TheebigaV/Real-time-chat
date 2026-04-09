import axios from 'axios';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL: API_BASE,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('idToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const verifyTokenAPI = async (idToken: string) => {
  const response = await api.post('/auth/verify', { idToken });
  return response.data;
};

export const sendMessageToAPI = async (senderId: string, receiverId: string, content: string) => {
  const response = await api.post('/chat/send', { senderId, receiverId, content });
  return response.data;
};

export const getMessagesAPI = async (otherUserId: string) => {
  const response = await api.get(`/chat/messages/${otherUserId}`);
  return response.data;
};
