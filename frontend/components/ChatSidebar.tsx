"use client";

import React, { useEffect, useState } from 'react';
import { useChatStore } from '../store/chatStore';
import { api } from '../services/api';

export default function ChatSidebar() {
  const { conversations, setConversations, setOtherUser, otherUser, currentUser } = useChatStore();
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [allUsers, setAllUsers] = useState<{ uid: string; name: string }[]>([]);
  const [showUserList, setShowUserList] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [convRes, usersRes] = await Promise.all([
          api.get('/chat/conversations'),
          api.get('/auth/users')
        ]);
        setConversations(convRes.data.conversations);
        setAllUsers(usersRes.data.users.filter((u: any) => u.uid !== currentUser?.uid));
      } catch (error) {
        console.error('Failed to fetch data', error);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser) {
      fetchData();
    }
  }, [currentUser, setConversations]);

  const filteredConversations = conversations.filter(c =>
    c.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredUsers = allUsers.filter(u =>
    u.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.uid.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div style={styles.sidebar}>
      <div style={styles.header}>
        <h2 style={styles.title}>Chat</h2>
      </div>

      <div style={styles.tabs}>
        <button
          onClick={() => setShowUserList(false)}
          style={{
            ...styles.tab,
            borderBottom: !showUserList ? '3px solid #007bff' : 'none',
            color: !showUserList ? '#007bff' : '#666'
          }}
        >
          Chats
        </button>
        <button
          onClick={() => setShowUserList(true)}
          style={{
            ...styles.tab,
            borderBottom: showUserList ? '3px solid #007bff' : 'none',
            color: showUserList ? '#007bff' : '#666'
          }}
        >
          All Users
        </button>
      </div>

      <div style={styles.searchContainer}>
        <input
          type="text"
          placeholder={showUserList ? "Search all users..." : "Search chats..."}
          style={styles.searchInput}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div style={styles.conversationList}>
        {loading ? (
          <p style={styles.emptyText}>Loading...</p>
        ) : showUserList ? (
          filteredUsers.length === 0 ? (
            <p style={styles.emptyText}>No users found</p>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.uid}
                style={styles.conversationItem}
                onClick={() => {
                  setOtherUser({ uid: user.uid, name: user.name });
                  setSearchTerm('');
                }}
              >
                <div style={styles.avatar}>{user.name.substring(0, 2).toUpperCase()}</div>
                <div style={styles.convDetails}>
                  <div style={styles.convName}>{user.name}</div>
                  <div style={styles.lastMessage}>Click to start chatting</div>
                </div>
              </div>
            ))
          )
        ) : filteredConversations.length === 0 ? (
          <p style={styles.emptyText}>No conversations yet. Switch to "All Users" to find someone.</p>
        ) : (
          filteredConversations.map((conv) => (
            <div
              key={conv.uid}
              style={{
                ...styles.conversationItem,
                backgroundColor: otherUser?.uid === conv.uid ? '#f0f2f5' : 'transparent'
              }}
              onClick={() => setOtherUser({ uid: conv.uid, name: conv.name || 'User ' + conv.uid.substring(0, 4) })}
            >
              <div style={styles.avatar}>
                {(conv.name || conv.uid).substring(0, 2).toUpperCase()}
              </div>
              <div style={styles.convDetails}>
                <div style={styles.convHeader}>
                  <span style={styles.convName}>{conv.name || conv.uid.substring(0, 8)}</span>
                  <span style={styles.convTime}>
                    {conv.timestamp ? new Date(conv.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                  </span>
                </div>
                <div style={styles.lastMessage}>
                  {conv.lastMessage || 'No messages yet'}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div style={styles.footer}>
        <div style={styles.myProfile}>
          <span style={styles.myLabel}>Logged in as:</span>
          <span style={styles.myEmail}>{currentUser?.email}</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  sidebar: {
    width: '350px',
    height: '100%',
    display: 'flex',
    flexDirection: 'column' as const,
    borderRight: '1px solid #e1e5e9',
    backgroundColor: '#ffffff',
  },
  header: {
    padding: '20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    margin: 0,
    color: '#1a1d24',
  },
  tabs: {
    display: 'flex',
    borderBottom: '1px solid #e1e5e9',
    backgroundColor: '#fff',
  },
  tab: {
    flex: 1,
    padding: '12px',
    border: 'none',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '600',
    transition: 'all 0.2s',
  },
  searchContainer: {
    padding: '10px 20px',
    backgroundColor: '#fff',
  },
  searchInput: {
    width: '100%',
    padding: '10px 15px',
    borderRadius: '8px',
    border: '1px solid #e1e5e9',
    backgroundColor: '#f8f9fa',
    outline: 'none',
    fontSize: '14px',
  },
  conversationList: {
    flex: 1,
    overflowY: 'auto' as const,
  },
  conversationItem: {
    display: 'flex',
    padding: '15px 20px',
    cursor: 'pointer',
    transition: 'background-color 0.2s',
    alignItems: 'center',
    gap: '12px',
    borderBottom: '1px solid #f0f2f5',
  },
  avatar: {
    width: '45px',
    height: '45px',
    borderRadius: '50%',
    backgroundColor: '#e7f1ff',
    color: '#007bff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px',
    flexShrink: 0,
  },
  convDetails: {
    flex: 1,
    minWidth: 0,
  },
  convHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '4px',
  },
  convName: {
    fontWeight: '600',
    color: '#1a1d24',
    fontSize: '15px',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  convTime: {
    fontSize: '12px',
    color: '#666',
  },
  lastMessage: {
    fontSize: '13px',
    color: '#666',
    whiteSpace: 'nowrap' as const,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  emptyText: {
    padding: '20px',
    textAlign: 'center' as const,
    color: '#666',
    fontSize: '14px',
  },
  footer: {
    padding: '12px 20px',
    backgroundColor: '#fff',
    borderTop: '1px solid #e1e5e9',
  },
  myProfile: {
    display: 'flex',
    flexDirection: 'column' as const,
  },
  myLabel: {
    fontSize: '11px',
    color: '#888',
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
  },
  myEmail: {
    fontSize: '13px',
    fontWeight: '600',
    color: '#333',
  },
};
