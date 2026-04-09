"use client";

import React, { useState, FormEvent } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
}

export default function ChatInput({ onSend }: ChatInputProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSend(text.trim());
      setText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your message..."
        style={styles.input}
      />
      <button type="submit" style={styles.button} disabled={!text.trim()}>
        Send
      </button>
    </form>
  );
}

const styles = {
  form: {
    display: 'flex',
    padding: '20px',
    backgroundColor: 'var(--panel-bg)',
    borderTop: '1px solid var(--border-color)',
    gap: '12px',
  },
  input: {
    flex: 1,
    padding: '16px 20px',
    borderRadius: '30px',
    border: '1px solid var(--border-color)',
    backgroundColor: 'var(--bg-color)',
    color: 'var(--text-primary)',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color 0.2s',
  },
  button: {
    padding: '0 24px',
    borderRadius: '30px',
    border: 'none',
    backgroundColor: 'var(--user-msg-bg)',
    color: '#fff',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background-color 0.2s, transform 0.1s',
  }
} as const;
