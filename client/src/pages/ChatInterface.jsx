import { useState, useRef, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlinePaperAirplane, HiOutlineDocumentText } from 'react-icons/hi';
import { BsRobot, BsPerson } from 'react-icons/bs';
import { mockChatMessages, suggestedQuestions, mockAnalysis } from '../utils/mockData';
import '../styles/chat.css';

const aiResponses = {
  'What are the payment terms?': 'Based on the contract analysis, the payment terms require **Net-15 payment** (within 15 days of invoice). Late payments incur an **18% annual compound interest penalty**, and the defaulting party bears all collection costs including attorney fees. This is significantly above market standard.',
  'Can I terminate this contract early?': 'Termination rights are highly asymmetric. The **Provider can terminate with just 30 days notice** for any reason. However, as the Client, you can only terminate for **material breach** after providing 90 days written notice AND a 60-day cure period — a total of 150 days.',
  'What are the biggest risks?': 'The top 3 risks identified are:\n\n1. **Auto-renewal with 15% price escalation** — Prices can increase up to 15% annually without notice\n2. **Asymmetric termination rights** — 150-day exit timeline for you vs. 30 days for them\n3. **Excessive late payment penalties** — 18% compound interest, well above market rates',
  'Are there any hidden traps?': 'Yes, 3 hidden traps were detected:\n\n🚨 **Auto-Renewal Trap** — Contract renews automatically unless you cancel 90 days early. With 15% compound price increases, costs escalate quickly.\n\n🚨 **Cancellation Penalty** — You face a 150-day exit timeline while they can leave in 30 days.\n\n⚠️ **Excessive Late Fees** — 18% compound interest + full attorney fee liability.',
  'What protections am I missing?': 'The contract is missing 4 critical protections:\n\n1. **Data Protection Clause** — No GDPR/CCPA compliance provisions\n2. **Force Majeure** — No protection against unforeseeable events\n3. **Dispute Resolution** — No mediation/arbitration mechanism\n4. **SLA/Performance Standards** — No defined service quality metrics',
  'Explain the liability clause simply': 'In simple terms: If something goes wrong with their service, the **most they\'ll pay you is what you paid them in the last 3 months**. They won\'t cover any indirect damage — like lost business or missed opportunities. The 3-month cap is quite low; most contracts offer 12 months.',
};

export default function ChatInterface() {
  const { contractId } = useParams();
  const [messages, setMessages] = useState(mockChatMessages);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const sendMessage = (text) => {
    if (!text.trim()) return;

    const userMessage = {
      id: `m-${Date.now()}`,
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const response = aiResponses[text.trim()] ||
        `Based on my analysis of this contract, here's what I found regarding your question:\n\nThe contract contains several clauses related to your query. The key points are that the terms generally favor the service provider, with limited protections for the client. I'd recommend reviewing the specific clauses highlighted in the analysis tab for more details.\n\nWould you like me to explain any specific clause in more detail?`;

      const aiMessage = {
        id: `m-${Date.now() + 1}`,
        role: 'ai',
        content: response,
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
        sources: [{ label: 'Clause 1 - Payment' }, { label: 'Clause 2 - Termination' }],
      };

      setIsTyping(false);
      setMessages(prev => [...prev, aiMessage]);
    }, 1500 + Math.random() * 1000);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="chat-page" id="chat-page">
      <div className="chat-content">
        <div className="chat-main">
          {/* Chat Header */}
          <div className="chat-header">
            <div className="chat-header-left">
              <div className="chat-header-icon">
                <BsRobot />
              </div>
              <div className="chat-header-info">
                <h3>Contract Q&A Assistant</h3>
                <p>Ask anything about your contract</p>
              </div>
            </div>
            <Link to={`/analysis/${contractId || '1'}`} className="btn btn-ghost btn-sm">
              <HiOutlineDocumentText size={16} />
              View Analysis
            </Link>
          </div>

          {/* Messages */}
          <div className="chat-messages" id="chat-messages">
            {messages.length <= 1 && (
              <div className="chat-welcome">
                <div className="chat-welcome-icon">🤖</div>
                <h3>Ask me anything about this contract</h3>
                <p>I can explain clauses, identify risks, compare terms, and provide legal context for any part of the document.</p>
                <div className="suggested-questions">
                  {suggestedQuestions.map((q, i) => (
                    <button
                      key={i}
                      className="suggested-question"
                      onClick={() => sendMessage(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                className={`message message-${msg.role}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className={`message-avatar message-avatar-${msg.role}`}>
                  {msg.role === 'ai' ? <BsRobot size={16} /> : <BsPerson size={16} />}
                </div>
                <div>
                  <div className="message-content">
                    {msg.content.split('\n').map((line, i) => (
                      <span key={i}>
                        {line.split(/(\*\*[^*]+\*\*)/).map((part, j) => {
                          if (part.startsWith('**') && part.endsWith('**')) {
                            return <strong key={j}>{part.slice(2, -2)}</strong>;
                          }
                          return part;
                        })}
                        {i < msg.content.split('\n').length - 1 && <br />}
                      </span>
                    ))}

                    {msg.sources && msg.sources.length > 0 && (
                      <div className="message-sources">
                        <div className="message-sources-label">Sources</div>
                        {msg.sources.map((src, i) => (
                          <span key={i} className="message-source-chip">📎 {src.label}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="message-time">{msg.timestamp}</div>
                </div>
              </motion.div>
            ))}

            {isTyping && (
              <div className="message message-ai">
                <div className="message-avatar message-avatar-ai">
                  <BsRobot size={16} />
                </div>
                <div className="message-content">
                  <div className="typing-indicator">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="chat-input-container">
            <div className="chat-input-wrapper">
              <textarea
                ref={inputRef}
                className="chat-input"
                placeholder="Ask a question about your contract..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                id="chat-input"
              />
              <button
                className="chat-send-btn"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isTyping}
                id="chat-send-btn"
                aria-label="Send message"
              >
                <HiOutlinePaperAirplane size={16} style={{ transform: 'rotate(90deg)' }} />
              </button>
            </div>
          </div>
        </div>

        {/* Context Sidebar */}
        <div className="chat-context-sidebar">
          <div>
            <div className="context-section-title">Active Contract</div>
            <div className="context-contract-card">
              <div className="context-contract-name">SaaS_Service_Agreement_2024.pdf</div>
              <div className="context-contract-meta">2.4 MB · 24 clauses</div>
            </div>
          </div>

          <div>
            <div className="context-section-title">Quick Stats</div>
            <div className="context-stats">
              <div className="context-stat">
                <div className="context-stat-value" style={{ color: 'hsl(var(--risk-high))' }}>72</div>
                <div className="context-stat-label">Risk Score</div>
              </div>
              <div className="context-stat">
                <div className="context-stat-value">24</div>
                <div className="context-stat-label">Clauses</div>
              </div>
              <div className="context-stat">
                <div className="context-stat-value" style={{ color: 'hsl(var(--risk-high))' }}>3</div>
                <div className="context-stat-label">Traps</div>
              </div>
              <div className="context-stat">
                <div className="context-stat-value" style={{ color: 'hsl(var(--risk-medium))' }}>4</div>
                <div className="context-stat-label">Gaps</div>
              </div>
            </div>
          </div>

          <div>
            <div className="context-section-title">Quick Ask</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
              {suggestedQuestions.slice(0, 4).map((q, i) => (
                <button
                  key={i}
                  className="suggested-question"
                  style={{ textAlign: 'left', width: '100%', display: 'block' }}
                  onClick={() => sendMessage(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
