"use client";

import { useEffect } from 'react';
import Login from '../components/Login';
import ChatWindow from '../components/ChatWindow';
import { useChatStore } from '../store/chatStore';

export default function Page() {
  const { currentUser } = useChatStore();

  useEffect(() => {
    // Check if user is already logged in on page load
    const idToken = localStorage.getItem('idToken');
    if (idToken && !currentUser) {
      // You could verify the token here if needed
      // For now, we'll let the user re-login if needed
    }
  }, [currentUser]);

  return (
    <main style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {currentUser ? <ChatWindow /> : <Login />}
    </main>
  );
}
