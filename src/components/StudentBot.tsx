'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  intent?: string;
  data?: any;
}

export default function StudentBot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const [userName, setUserName] = useState('');
  const [unreadCount, setUnreadCount] = useState(1); // Start with 1 to notify user of welcome msg
  const chatEndRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // 1. Fetch user session on load and route changes
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data && data.authenticated) {
          setIsAuth(true);
          setUserName(data.user.name);
        } else {
          setIsAuth(false);
          setUserName('');
        }
      })
      .catch(() => {
        setIsAuth(false);
        setUserName('');
      });
  }, [pathname]);

  // 2. Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: 'welcome',
          sender: 'bot',
          text: `Hi! Welcome to EduManage! 🎓 I'm EduBot, your personal academic assistant. Ask me about fees, notice board announcements, course programs, document status, or your digital student card.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          intent: 'greetings'
        }
      ]);
    }
  }, [messages]);

  // 3. Scroll to bottom of chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, loading]);

  const handleOpenBot = () => {
    setIsOpen(true);
    setUnreadCount(0);
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend }),
      });

      if (!res.ok) throw new Error('API request failed');

      const data = await res.json();
      
      const botMsg: Message = {
        id: Math.random().toString(),
        sender: 'bot',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: data.intent,
        data: data.data
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const errorMsg: Message = {
        id: Math.random().toString(),
        sender: 'bot',
        text: "Sorry, I am facing connectivity issues to the server. Please try again later.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendMessage(input);
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: `Chat history cleared! How can I help you today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        intent: 'greetings'
      }
    ]);
  };

  // Rendering rich cards inside bot message bubble
  const renderRichContent = (msg: Message) => {
    if (!msg.data) return null;

    switch (msg.intent) {
      case 'fees':
        if (msg.data.isGuest) {
          return (
            <div className="bot-card fees-card">
              <h4>Program Estimated Fees</h4>
              <div className="bot-card-list">
                {msg.data.courses?.map((c: any) => (
                  <div key={c.id} className="fees-item">
                    <span className="course-name">📚 {c.name}</span>
                    <span className="fee-amount">₹{c.totalEstFee.toLocaleString()} ({c.semesterCount} Sems)</span>
                  </div>
                ))}
              </div>
              <div className="card-footer-tip">Sign in to view your ledger.</div>
            </div>
          );
        } else {
          return (
            <div className="bot-card fees-card">
              <h4>Fee Ledger Summary</h4>
              <div className="fee-progress-bar-container">
                <div className="fee-progress-text">
                  <span>Completed Fees ({msg.data.paidCount}/{msg.data.totalCount})</span>
                  <span>{msg.data.percentage}%</span>
                </div>
                <div className="fee-progress-track">
                  <div className="fee-progress-fill" style={{ width: `${msg.data.percentage}%` }}></div>
                </div>
              </div>
              <div className="bot-fees-grid">
                {msg.data.fees?.map((fee: any) => (
                  <div key={fee.key} className={`bot-fee-chip ${fee.paid ? 'paid' : 'unpaid'}`}>
                    <span className="status-indicator">{fee.paid ? '✓' : '✗'}</span>
                    <span className="fee-label">{fee.label}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        }

      case 'profile':
        if (msg.data.isGuest) return null;
        return (
          <div className="bot-card profile-card">
            <div className="bot-profile-header">
              <div className="bot-avatar">👤</div>
              <div>
                <h5>{msg.data.name}</h5>
                <span className="bot-badge">{msg.data.id}</span>
              </div>
            </div>
            <div className="bot-profile-details">
              <div className="profile-detail-line"><strong>Program:</strong> {msg.data.program}</div>
              <div className="profile-detail-line"><strong>Email:</strong> {msg.data.email}</div>
              <div className="profile-detail-line"><strong>Phone:</strong> {msg.data.contact}</div>
              <div className="profile-detail-line"><strong>Address:</strong> {msg.data.address}</div>
            </div>
          </div>
        );

      case 'notices':
        return (
          <div className="bot-card notices-card">
            <h4>Latest Bulletins</h4>
            <div className="bot-notices-list">
              {msg.data.notices?.map((n: any, idx: number) => (
                <div key={idx} className={`bot-notice-item border-${n.type}`}>
                  <span className="notice-date">{n.date}</span>
                  <p className="notice-title">{n.title}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'courses':
        return (
          <div className="bot-card courses-card">
            <h4>Offered Programs</h4>
            <div className="bot-courses-list">
              {msg.data.courses?.map((c: any) => (
                <div key={c.id} className="course-card-details">
                  <h5>{c.name}</h5>
                  <div className="semester-pill-container">
                    {c.semesters?.map((s: any, sIdx: number) => (
                      <div key={sIdx} className="semester-price-pill">
                        <span>Sem {sIdx+1}:</span> <strong>₹{s.fee.toLocaleString()}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'documents':
        if (msg.data.isGuest) return null;
        return (
          <div className="bot-card docs-card">
            <h4>Uploaded Document Files</h4>
            {msg.data.documents && msg.data.documents.length > 0 ? (
              <div className="bot-docs-list">
                {msg.data.documents.map((d: any) => (
                  <div key={d.id} className="doc-item">
                    <span className="doc-icon">📄</span>
                    <div className="doc-meta">
                      <span className="doc-title">{d.title}</span>
                      <span className="doc-filename">{d.filename}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="empty-docs">No documents uploaded yet. Go to Document Manager below to upload.</p>
            )}
          </div>
        );

      case 'id_card':
        if (msg.data.isGuest) return null;
        return (
          <div className="bot-card idcard-card">
            <div className="mini-id-card">
              <div className="mini-id-header">
                <h6>UNIVERSITY ID CARD</h6>
              </div>
              <div className="mini-id-body">
                <div className="mini-id-avatar">👤</div>
                <div className="mini-id-info">
                  <strong>{msg.data.name}</strong>
                  <span>{msg.data.program}</span>
                  <span className="mini-id-num">{msg.data.id}</span>
                </div>
              </div>
            </div>
            <button onClick={() => window.print()} className="btn btn-primary btn-sm bot-print-btn">
              🖨️ Print Identity Card
            </button>
          </div>
        );

      case 'help':
        return (
          <div className="bot-card contacts-card">
            <h4>Support Helpdesk Directory</h4>
            <div className="bot-contacts-list">
              {msg.data.contacts?.map((c: any, idx: number) => (
                <div key={idx} className="contact-box">
                  <strong>{c.department}</strong>
                  <div className="contact-meta">✉️ {c.email}</div>
                  <div className="contact-meta">📞 {c.phone}</div>
                </div>
              ))}
            </div>
          </div>
        );

      case 'unknown':
        return (
          <div className="bot-suggestions-grid">
            {msg.data.suggestions?.map((s: any, idx: number) => (
              <button
                key={idx}
                className="bot-suggestion-chip"
                onClick={() => handleSendMessage(s.query)}
              >
                {s.label}
              </button>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  // Pre-configured chips for quick action depending on login status
  const quickActionChips = isAuth 
    ? [
        { label: '💳 Fee Status', query: 'What is my fee status?' },
        { label: '📢 Notice Board', query: 'Show announcements' },
        { label: '👤 Profile Details', query: 'Show my profile details' },
        { label: '🪪 Print ID Card', query: 'Show my student card' },
        { label: '📄 My Documents', query: 'Show my uploaded documents' },
        { label: '📞 Help Desk', query: 'Contact registrar support' }
      ]
    : [
        { label: '📚 Available Courses', query: 'What programs are available?' },
        { label: '💰 Course Fees', query: 'Show program fees' },
        { label: '📝 Registration Guide', query: 'How do I register an account?' },
        { label: '🔑 Password Help', query: 'Forgot my password instructions' },
        { label: '📞 Support Desk', query: 'Help desk email contact' }
      ];

  return (
    <div className="student-bot-widget no-print">
      {/* 1. Floating Collapsed Button */}
      {!isOpen && (
        <button className="bot-float-btn" onClick={handleOpenBot} title="Open Assistant">
          <div className="bot-icon-wrapper">
            <span className="bot-emoji">🎓</span>
            <span className="bot-text-hint">EduBot</span>
          </div>
          {unreadCount > 0 && <span className="unread-badge">{unreadCount}</span>}
          <div className="pulse-ring"></div>
        </button>
      )}

      {/* 2. Expanded Chat Window */}
      {isOpen && (
        <div className="bot-window glass-panel">
          {/* Header */}
          <div className="bot-header">
            <div className="bot-brand-info">
              <div className="bot-logo-small">🎓</div>
              <div>
                <h4>EduBot</h4>
                <div className="bot-status">
                  <span className="status-dot-active"></span>
                  <span>Online Assistant</span>
                </div>
              </div>
            </div>
            <div className="bot-actions">
              <button className="bot-action-btn" onClick={handleClearChat} title="Clear Chat">
                🧹
              </button>
              <button className="bot-action-btn close-btn" onClick={() => setIsOpen(false)} title="Close Chat">
                ✕
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div className="bot-messages-container">
            {messages.map((msg) => (
              <div key={msg.id} className={`message-row ${msg.sender === 'user' ? 'user-row' : 'bot-row'}`}>
                <div className="message-wrapper">
                  <div className="message-bubble">
                    <p className="message-text">{msg.text}</p>
                    <span className="message-time">{msg.timestamp}</span>
                  </div>
                  {renderRichContent(msg)}
                </div>
              </div>
            ))}
            
            {/* Loading Indicator */}
            {loading && (
              <div className="message-row bot-row">
                <div className="message-wrapper">
                  <div className="message-bubble typing-bubble">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Action chips (Axis AHA Style) */}
          <div className="bot-chips-scroller">
            <div className="chips-container">
              {quickActionChips.map((chip, idx) => (
                <button
                  key={idx}
                  className="quick-chip-btn"
                  onClick={() => handleSendMessage(chip.query)}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Message Input Box (Axis AHA Style) */}
          <div className="bot-input-area">
            <div className="input-inner-wrapper">
              <input
                type="text"
                placeholder={isAuth ? "Ask EduBot... (e.g. show my fees)" : "Ask general question..."}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                className="bot-input-control"
              />
              <button 
                className="bot-mic-indicator" 
                title="Voice input simulation" 
                onClick={() => handleSendMessage("What is my fee status?")}
              >
                🎙️
              </button>
              <button 
                onClick={() => handleSendMessage(input)} 
                className="bot-send-btn"
                disabled={!input.trim()}
              >
                <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
