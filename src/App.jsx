import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  MessageSquarePlus,
  Moon,
  Reply,
  Search,
  SendHorizontal,
  Smile,
  Sun,
  Users,
  X
} from 'lucide-react';
import { FriendsLogo } from './components/FriendsLogo';
import { INITIAL_CHATS, SMART_REPLIES } from './data/initialChats';

const STORAGE_KEY = 'friends_messenger_chats_v1';
const THEME_KEY = 'friends_messenger_theme_v1';
const QUICK_EMOJIS = ['❤️', '👍', '😊', '✨', '🎉', '🙏'];

function formatNow() {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'F';
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light');
  const [chats, setChats] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : INITIAL_CHATS;
    } catch {
      return INITIAL_CHATS;
    }
  });

  const [activeChatId, setActiveChatId] = useState(() => chats[0]?.id || null);
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [typingChatId, setTypingChatId] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('direct');

  const messagesEndRef = useRef(null);
  const channelRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch {
      // Ignore storage quota errors
    }
  }, [chats]);

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel('friends-messenger');
      ch.onmessage = (event) => {
        if (event.data?.type === 'SYNC_CHATS' && Array.isArray(event.data.chats)) {
          setChats(event.data.chats);
        }
      };
      channelRef.current = ch;
      return () => ch.close();
    }
  }, []);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) || null,
    [chats, activeChatId]
  );

  const filteredChats = useMemo(() => {
    return chats.filter((c) => {
      if (filter !== 'all' && c.type !== filter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const lastMsg = c.messages[c.messages.length - 1]?.text || '';
        return c.name.toLowerCase().includes(q) || lastMsg.toLowerCase().includes(q);
      }
      return true;
    });
  }, [chats, filter, search]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages?.length, typingChatId]);

  const broadcastUpdate = (nextChats) => {
    channelRef.current?.postMessage({ type: 'SYNC_CHATS', chats: nextChats });
  };

  const selectChat = (id) => {
    setActiveChatId(id);
    setMobileShowChat(true);
    setReplyTo(null);
    setChats((prev) =>
      prev.map((c) => (c.id === id && c.unread > 0 ? { ...c, unread: 0 } : c))
    );
  };

  const handleSend = () => {
    const text = draft.trim();
    if (!text || !activeChat) return;

    const newMsg = {
      id: `m-${Date.now()}`,
      sender: 'You',
      isMe: true,
      text,
      time: formatNow(),
      reactions: [],
      replyTo: replyTo ? { sender: replyTo.sender, text: replyTo.text } : null
    };

    const targetId = activeChat.id;
    const targetName = activeChat.type === 'group' ? 'Maya' : activeChat.name;

    setChats((prev) => {
      const next = prev.map((c) =>
        c.id === targetId ? { ...c, messages: [...c.messages, newMsg], unread: 0 } : c
      );
      broadcastUpdate(next);
      return next;
    });

    setDraft('');
    setReplyTo(null);
    setShowEmojiPicker(false);

    // Simulated friend reply for interactive feel
    setTypingChatId(targetId);
    setTimeout(() => {
      const replyText = SMART_REPLIES[Math.floor(Math.random() * SMART_REPLIES.length)];
      const friendMsg = {
        id: `m-${Date.now() + 1}`,
        sender: targetName,
        isMe: false,
        text: replyText,
        time: formatNow(),
        reactions: []
      };
      setChats((prev) => {
        const next = prev.map((c) =>
          c.id === targetId ? { ...c, messages: [...c.messages, friendMsg] } : c
        );
        broadcastUpdate(next);
        return next;
      });
      setTypingChatId((curr) => (curr === targetId ? null : curr));
    }, 1100);
  };

  const toggleReaction = (msgId, emoji) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== activeChat.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== msgId) return m;
            const exists = m.reactions.includes(emoji);
            return {
              ...m,
              reactions: exists
                ? m.reactions.filter((r) => r !== emoji)
                : [...m.reactions, emoji]
            };
          })
        };
      })
    );
  };

  const handleCreateChat = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    const palette = ['#D97757', '#6C8A72', '#5B768A', '#9C6F5C', '#7D6B91'];
    const newChat = {
      id: `chat-${Date.now()}`,
      name: trimmed,
      type: newType,
      color: palette[chats.length % palette.length],
      initials: getInitials(trimmed),
      status: 'online',
      subtitle: newType === 'group' ? 'Group circle · Just created' : 'Online now',
      unread: 0,
      messages: [
        {
          id: `m-${Date.now()}`,
          sender: trimmed,
          isMe: false,
          text:
            newType === 'group'
              ? `Welcome to ${trimmed}! Say hello to everyone in the circle.`
              : `Hey! Great connecting with you on Friends.`,
          time: formatNow(),
          reactions: []
        }
      ]
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setMobileShowChat(true);
    setNewName('');
    setShowNewModal(false);
  };

  return (
    <div className="app-shell">
      {/* Left Sidebar */}
      <aside className={`sidebar ${mobileShowChat ? 'hidden-mobile' : ''}`}>
        <div className="sidebar-header">
          <div className="brand">
            <FriendsLogo size={34} />
            <span className="brand-title">Friends</span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="icon-btn"
              title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              onClick={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              className="icon-btn primary"
              title="New conversation"
              onClick={() => setShowNewModal(true)}
            >
              <MessageSquarePlus size={18} />
            </button>
          </div>
        </div>

        <div className="search-wrap">
          <div className="search-box">
            <Search size={15} />
            <input
              type="text"
              placeholder="Search friends or messages..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="filter-tabs">
          {[
            { key: 'all', label: 'All' },
            { key: 'direct', label: 'Direct' },
            { key: 'group', label: 'Circles' }
          ].map((tab) => (
            <button
              key={tab.key}
              className={`filter-tab ${filter === tab.key ? 'active' : ''}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="chat-list">
          {filteredChats.map((chat) => {
            const last = chat.messages[chat.messages.length - 1];
            return (
              <div
                key={chat.id}
                className={`chat-item ${chat.id === activeChatId ? 'active' : ''}`}
                onClick={() => selectChat(chat.id)}
              >
                <div className="avatar" style={{ background: chat.color }}>
                  {chat.type === 'group' ? <Users size={18} /> : chat.initials}
                  <span className={`status-dot ${chat.status}`} />
                </div>
                <div className="chat-meta">
                  <div className="chat-meta-top">
                    <span className="chat-name">{chat.name}</span>
                    <span className="chat-time">{last?.time || ''}</span>
                  </div>
                  <div className="chat-meta-bottom">
                    <span className="chat-preview">
                      {last ? `${last.isMe ? 'You: ' : ''}${last.text}` : 'No messages yet'}
                    </span>
                    {chat.unread > 0 && <span className="unread-badge">{chat.unread}</span>}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="sidebar-footer">
          <div className="me-pill">
            <div className="avatar sm" style={{ background: '#D97757' }}>
              YO
              <span className="status-dot online" />
            </div>
            <div>
              <div className="me-name">You</div>
              <div className="me-status">Active in Friends</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Chat Pane */}
      <main className="chat-pane">
        {activeChat ? (
          <>
            <header className="chat-header">
              <div className="chat-header-left">
                <button
                  className="icon-btn mobile-back-btn"
                  onClick={() => setMobileShowChat(false)}
                  aria-label="Back to friends"
                >
                  <ArrowLeft size={20} />
                </button>
                <div className="avatar sm" style={{ background: activeChat.color }}>
                  {activeChat.type === 'group' ? <Users size={16} /> : activeChat.initials}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div className="chat-header-title">{activeChat.name}</div>
                  <div className="chat-header-sub">{activeChat.subtitle}</div>
                </div>
              </div>
            </header>

            <div className="messages-scroll">
              <div className="messages-inner">
                {activeChat.messages.map((msg) => (
                  <div key={msg.id} className={`msg-row ${msg.isMe ? 'me' : 'other'}`}>
                    {!msg.isMe && activeChat.type === 'group' && (
                      <div className="msg-sender">{msg.sender}</div>
                    )}
                    <div className="msg-bubble">
                      {msg.replyTo && (
                        <div className="msg-reply-quote">
                          <strong>{msg.replyTo.sender}:</strong> {msg.replyTo.text}
                        </div>
                      )}
                      {msg.text}
                    </div>

                    {msg.reactions?.length > 0 && (
                      <div style={{ display: 'flex', gap: 4 }}>
                        {msg.reactions.map((emoji) => (
                          <button
                            key={emoji}
                            className="reaction-pill"
                            onClick={() => toggleReaction(msg.id, emoji)}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="msg-footer">
                      <span className="msg-time">{msg.time}</span>
                      <div className="msg-actions">
                        <button
                          className="icon-btn"
                          style={{ width: 24, height: 24 }}
                          title="Reply"
                          onClick={() => setReplyTo(msg)}
                        >
                          <Reply size={13} />
                        </button>
                        <button
                          className="icon-btn"
                          style={{ width: 24, height: 24 }}
                          title="React ❤️"
                          onClick={() => toggleReaction(msg.id, '❤️')}
                        >
                          ❤️
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {typingChatId === activeChat.id && (
                  <div className="typing-indicator" aria-label="Typing">
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                    <span className="typing-dot" />
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            <div className="composer-wrap">
              <div className="composer-inner">
                {replyTo && (
                  <div className="reply-banner">
                    <span>
                      Replying to <strong>{replyTo.sender}</strong>: {replyTo.text.slice(0, 60)}
                    </span>
                    <button
                      className="icon-btn"
                      style={{ width: 24, height: 24 }}
                      onClick={() => setReplyTo(null)}
                    >
                      <X size={14} />
                    </button>
                  </div>
                )}

                {showEmojiPicker && (
                  <div style={{ display: 'flex', gap: 6, padding: '4px 6px 8px' }}>
                    {QUICK_EMOJIS.map((em) => (
                      <button
                        key={em}
                        className="icon-btn"
                        style={{ fontSize: 18 }}
                        onClick={() => setDraft((d) => d + em)}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                )}

                <div className="composer-row">
                  <button
                    className="icon-btn"
                    title="Emoji"
                    onClick={() => setShowEmojiPicker((s) => !s)}
                  >
                    <Smile size={19} />
                  </button>
                  <textarea
                    rows={1}
                    className="composer-textarea"
                    placeholder={`Message ${activeChat.name}...`}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSend();
                      }
                    }}
                  />
                  <button
                    className="send-btn"
                    disabled={!draft.trim()}
                    onClick={handleSend}
                    aria-label="Send message"
                  >
                    <SendHorizontal size={18} />
                  </button>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="welcome-card">
            <FriendsLogo size={76} />
            <h1>Welcome to Friends</h1>
            <p>
              A warm, distraction-free space to stay close with the people who matter most.
            </p>
          </div>
        )}
      </main>

      {/* New Chat Modal */}
      {showNewModal && (
        <div className="modal-backdrop" onClick={() => setShowNewModal(false)}>
          <form
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateChat}
          >
            <h2>Start a new conversation</h2>
            <input
              type="text"
              className="field-input"
              placeholder="Friend or Circle name..."
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <button
                type="button"
                className={`filter-tab ${newType === 'direct' ? 'active' : ''}`}
                onClick={() => setNewType('direct')}
              >
                Direct Message
              </button>
              <button
                type="button"
                className={`filter-tab ${newType === 'group' ? 'active' : ''}`}
                onClick={() => setNewType('group')}
              >
                Friend Circle
              </button>
            </div>
            <div className="btn-row">
              <button type="button" className="btn" onClick={() => setShowNewModal(false)}>
                Cancel
              </button>
              <button type="submit" className="btn primary">
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
