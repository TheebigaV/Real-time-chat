"use client";

import React, { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import { useChatStore } from '../store/chatStore';
import { useChat } from '../hooks/useChat';
import { useSocket } from '../hooks/useSocket';

import ChatSidebar from './ChatSidebar';
import { signOut } from 'firebase/auth';
import { auth } from '../lib/firebase';

export default function ChatWindow() {
  const { messages, currentUser, otherUser, isConnected, clearChat } = useChatStore();
  const { loadMessages } = useChat();
  const { sendMessage: socketSendMessage } = useSocket();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (otherUser) {
      loadMessages();
    }
  }, [otherUser?.uid, loadMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    console.log('>>> [ChatWindow] handleSendMessage called:', text);
    if (text.trim() && currentUser && otherUser) {
      const tempId = Date.now().toString();
      const newMessage = {
        id: tempId,
        senderId: currentUser.uid,
        receiverId: otherUser.uid,
        content: text.trim(),
        createdAt: new Date().toISOString()
      };

      console.log('>>> [ChatWindow] Adding local message');
      useChatStore.getState().addMessage(newMessage);

      try {
        console.log('>>> [ChatWindow] Calling socketSendMessage');
        socketSendMessage(text.trim());
      } catch (error) {
        console.error('>>> [ChatWindow] Failed to send message:', error);
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      clearChat();
      localStorage.removeItem('idToken');
      window.location.reload();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  if (!currentUser) return null;

  return (
    <div style={styles.layout}>
      <ChatSidebar />

      <div style={styles.mainChat}>
        <header style={styles.header}>
          <div style={styles.headerLeft}>
            {otherUser ? (
              <>
                <div style={{ ...styles.statusDot, backgroundColor: isConnected ? '#4CAF50' : '#f44336' }} />
                <div>
                  <h3 style={styles.otherUserName}>{otherUser.name}</h3>
                  <span style={styles.statusText}>{isConnected ? 'Online' : 'Reconnecting...'}</span>
                </div>
              </>
            ) : (
              <h3 style={styles.otherUserName}>Select a contact to start chatting</h3>
            )}
          </div>
          <div style={styles.headerRight}>
            <button onClick={handleSignOut} style={styles.signOutButton}>Sign Out</button>
          </div>
        </header>

        <div style={styles.chatArea}>
          {!otherUser ? (
            <div style={styles.welcomeContainer}>
              <div style={styles.medicalIcon}>+</div>
              <h2 style={styles.welcomeTitle}>Welcome to ChatApp</h2>
              <p style={styles.welcomeText}>Select a conversation from the sidebar or start a new one using the "+" button.</p>
            </div>
          ) : messages.length === 0 ? (
            <div style={styles.welcomeContainer}>
              <div style={styles.medicalIcon}>+</div>
              <h2 style={styles.welcomeTitle}>Start of conversation</h2>
              <p style={styles.welcomeText}>Say hello to {otherUser.name}!</p>
            </div>
          ) : (
            <div style={styles.messageList}>
              {messages.map((msg) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  currentUserId={currentUser?.uid || ''}
                />
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {otherUser && (
          <div style={styles.inputContainer}>
            <ChatInput onSend={handleSendMessage} />
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  layout: {
    display: 'flex',
    height: '100vh',
    width: '100vw',
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  mainChat: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    backgroundColor: '#f8f9fa',
    height: '100%',
  },
  header: {
    padding: '16px 24px',
    backgroundColor: 'white',
    borderBottom: '1px solid #e1e5e9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    zIndex: 10,
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  chatArea: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column' as const,
    overflow: 'hidden',
    position: 'relative' as const,
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  headerRight: {
    display: 'flex',
    alignItems: 'center',
  },
  statusDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '12px',
    color: '#666',
  },
  otherUserName: {
    margin: 0,
    fontSize: '16px',
    fontWeight: '600',
    color: '#1a1d24',
  },
  signOutButton: {
    padding: '8px 16px',
    backgroundColor: 'transparent',
    color: '#007bff',
    border: '1px solid #007bff',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  welcomeContainer: {
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    flex: 1,
    textAlign: 'center' as const,
  },
  medicalIcon: {
    width: '80px',
    height: '80px',
    backgroundColor: '#e7f1ff',
    color: '#007bff',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '40px',
    fontWeight: 'bold',
    marginBottom: '24px',
  },
  welcomeTitle: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#1a1d24',
    marginBottom: '12px',
  },
  welcomeText: {
    fontSize: '16px',
    color: '#666',
    marginBottom: '32px',
    maxWidth: '450px',
  },
  messageList: {
    flex: 1,
    padding: '24px',
    overflowY: 'auto' as const,
    backgroundColor: '#f8f9fa',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '4px',
  },
  inputContainer: {
    padding: '20px',
    backgroundColor: 'white',
    borderTop: '1px solid #e1e5e9',
  },
};
