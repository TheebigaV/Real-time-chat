"use client";

import React from 'react';
import { Message } from '../store/chatStore';

interface MessageBubbleProps {
  message: Message;
  currentUserId: string;
}

export default function MessageBubble({ message, currentUserId }: MessageBubbleProps) {
  const isUser = message.senderId === currentUserId;

  return (
    <div style={{ ...styles.container, justifyContent: isUser ? 'flex-end' : 'flex-start' }}>
      {!isUser && (
        <div style={styles.avatar}>{message.senderId.slice(0, 2).toUpperCase()}</div>
      )}
      <div style={{
        ...styles.bubble,
        backgroundColor: isUser ? 'var(--user-msg-bg)' : 'var(--bot-msg-bg)',
        borderBottomRightRadius: isUser ? '4px' : '20px',
        borderBottomLeftRadius: !isUser ? '4px' : '20px',
      }}>
        <p style={styles.text}>{message.content}</p>
        <span style={styles.timestamp}>{new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    width: '100%',
    marginBottom: '20px',
    gap: '12px',
    alignItems: 'flex-end',
  },
  avatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: 'var(--accent-color)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: 'bold',
    flexShrink: 0,
  },
  bubble: {
    maxWidth: '75%',
    padding: '14px 18px',
    borderRadius: '20px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  },
  text: {
    fontSize: '16px',
    lineHeight: '1.5',
    margin: 0,
  },
  timestamp: {
    fontSize: '11px',
    color: 'var(--text-secondary)',
    alignSelf: 'flex-end',
    marginTop: '6px',
  }
} as const;
