import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContracts } from '../context/ContractContext';
import ScoreGauge from '../components/charts/ScoreGauge';
import {
  HiArrowLeft,
  HiOutlineDownload,
  HiOutlineChatAlt2,
  HiOutlineChevronDown,
  HiOutlineExclamation,
  HiOutlineShieldExclamation,
  HiOutlineLightBulb,
  HiOutlineInformationCircle,
} from 'react-icons/hi';
import { getRiskLevel, getGaugeColor } from '../utils/helpers';
import '../styles/analysis.css';

const TABS = ['Overview', 'Clauses', 'Traps', 'Gaps', 'Explain'];

export default function ContractAnalysis() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { selectContract, analysis, activeContract, loading } = useContracts();
  const [activeTab, setActiveTab] = useState('Overview');
  const [expandedClause, setExpandedClause] = useState(null);
  const [explanationLevel, setExplanationLevel] = useState('beginner');
  const [activeClauseInDoc, setActiveClauseInDoc] = useState(null);
  const [persona, setPersona] = useState('individual');

  useEffect(() => {
    selectContract(id || '1');
  }, [id, selectContract]);

  if (loading || !analysis) {
    return (
      <div className="analysis-page">
        <div className="analysis-content">
          <div className="page-loader">
            <div className="spinner spinner-lg" />
            <p className="page-loader-text">Analyzing contract...</p>
          </div>
        </div>
      </div>
    );
  }

  const toggleClause = (clauseId) => {
    setExpandedClause(expandedClause === clauseId ? null : clauseId);
    setActiveClauseInDoc(clauseId);
  };

  return (
    <div className="analysis-page" id="analysis-page">
      <div className="analysis-content">
        {/* Header */}
        <div className="analysis-header">
          <div className="analysis-header-left">
            <button className="analysis-back-btn" onClick={() => navigate('/dashboard')} aria-label="Back">
              <HiArrowLeft size={20} />
            </button>
            <div className="analysis-file-info">
              <h2>{activeContract?.fileName || 'Contract Analysis'}</h2>
              <div className="analysis-file-meta">
                <span>{activeContract?.fileSize}</span>
                <span>•</span>
                <span>{analysis.clauses?.length || 0} clauses</span>
                <span>•</span>
                <span className={`badge badge-risk-${getRiskLevel(analysis.riskScore)}`}>
                  Risk: {analysis.riskScore}/100
                </span>
              </div>
            </div>
          </div>
          <div className="analysis-header-actions">
            <div className="persona-selector" id="persona-selector">
              <span className="persona-selector-label">Analyzing as:</span>
              {[{id:'individual',label:'👤 Individual'},{id:'business',label:'🏢 Business'},{id:'lawyer',label:'⚖️ Lawyer'}].map(p => (
                <button
                  key={p.id}
                  className={`persona-btn ${persona === p.id ? 'active' : ''}`}
                  onClick={() => setPersona(p.id)}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <button className="btn btn-ghost btn-sm">
              <HiOutlineDownload size={16} />
              Export Report
            </button>
            <Link to={`/chat/${id || '1'}`} className="btn btn-primary btn-sm">
              <HiOutlineChatAlt2 size={16} />
              Ask AI
            </Link>
          </div>
        </div>

        {/* Split Pane */}
        <div className="analysis-split">
          {/* Left: Document Viewer */}
          <div className="document-viewer">
            <div className="document-toolbar">
              <div className="document-toolbar-left">
                <HiOutlineInformationCircle size={16} />
                Smart Highlighting
              </div>
              <div className="highlight-toggle-group">
                <span className="highlight-toggle active" style={{ color: 'hsl(var(--risk-high))' }}>
                  <span className="highlight-toggle-dot" />
                  <span>High</span>
                </span>
                <span className="highlight-toggle active" style={{ color: 'hsl(var(--risk-medium))' }}>
                  <span className="highlight-toggle-dot" />
                  <span>Medium</span>
                </span>
                <span className="highlight-toggle active" style={{ color: 'hsl(var(--risk-low))' }}>
                  <span className="highlight-toggle-dot" />
                  <span>Low</span>
                </span>
              </div>
            </div>
            <div className="document-body" id="document-body">
              {analysis.clauses?.map((clause) => (
                <motion.div
                  key={clause.id}
                  className={`clause-block risk-${clause.riskLevel} ${activeClauseInDoc === clause.id ? 'active' : ''}`}
                  onClick={() => toggleClause(clause.id)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  {clause.originalText}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Analysis Panel */}
          <div className="analysis-panel">
            <div className="analysis-tabs">
              {TABS.map(tab => (
                <button
                  key={tab}
                  className={`analysis-tab ${activeTab === tab ? 'active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                  {tab === 'Traps' && analysis.traps?.length > 0 && (
                    <span className="badge badge-risk-high" style={{ marginLeft: '6px', padding: '0 6px', fontSize: '10px' }}>
                      {analysis.traps.length}
                    </span>
                  )}
                  {tab === 'Gaps' && analysis.gaps?.length > 0 && (
                    <span className="badge badge-risk-medium" style={{ marginLeft: '6px', padding: '0 6px', fontSize: '10px' }}>
                      {analysis.gaps.length}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="analysis-panel-body">
              {/* Overview Tab */}
              {activeTab === 'Overview' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
                  <div className="risk-score-container card-glass">
                    <ScoreGauge score={analysis.riskScore} />
                    <div className="risk-categories">
                      {[
                        { name: 'Financial', value: analysis.riskCategories.financial },
                        { name: 'Legal', value: analysis.riskCategories.legal },
                        { name: 'Flexibility', value: analysis.riskCategories.flexibility },
                      ].map((cat) => (
                        <div key={cat.name} className="risk-category-card">
                          <div className="risk-category-value" style={{ color: getGaugeColor(cat.value) }}>
                            {cat.value}
                          </div>
                          <div className="risk-category-name">{cat.name}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: 'var(--space-6)' }}>
                    <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                      Clause Breakdown
                    </h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                      {['high', 'medium', 'low'].map(level => {
                        const count = analysis.clauses?.filter(c => c.riskLevel === level).length || 0;
                        const total = analysis.clauses?.length || 1;
                        return (
                          <div key={level} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            <span className={`badge badge-dot badge-risk-${level}`} style={{ minWidth: '90px' }}>
                              {level.charAt(0).toUpperCase() + level.slice(1)} Risk
                            </span>
                            <div className="progress-bar" style={{ flex: 1 }}>
                              <div
                                className="progress-fill"
                                style={{
                                  width: `${(count / total) * 100}%`,
                                  background: level === 'high' ? 'hsl(var(--risk-high))' : level === 'medium' ? 'hsl(var(--risk-medium))' : 'hsl(var(--risk-low))',
                                }}
                              />
                            </div>
                            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, minWidth: '20px', textAlign: 'right', color: 'var(--text-secondary)' }}>
                              {count}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Personalized Context */}
                  <div style={{ marginTop: 'var(--space-6)', padding: 'var(--space-4)', background: 'hsl(var(--primary-500) / 0.04)', borderRadius: 'var(--radius-md)', border: '1px solid hsl(var(--primary-500) / 0.1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)' }}>
                      <span style={{ fontSize: '1rem' }}>{persona === 'individual' ? '👤' : persona === 'business' ? '🏢' : '⚖️'}</span>
                      <strong style={{ fontSize: 'var(--text-sm)' }}>Personalized Risk Context</strong>
                    </div>
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
                      {persona === 'individual' && 'As an individual, this contract poses significant risk. The asymmetric termination clause and auto-renewal trap could lock you into unfavorable terms with no easy exit. The 18% compound penalty is unusually aggressive for personal agreements.'}
                      {persona === 'business' && 'For a business, the financial exposure from compound penalties and auto-renewal is manageable but should be negotiated. The lack of SLA metrics and data protection clauses are critical gaps for any B2B relationship.'}
                      {persona === 'lawyer' && 'Key concerns: unconscionable penalty clause (18% compound), adhesion-style termination asymmetry, and absence of standard protections (DPA, SLA, force majeure). Multiple clauses may be unenforceable under UCC §2-302.'}
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Clauses Tab */}
              {activeTab === 'Clauses' && (
                <motion.div className="clauses-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  {analysis.clauses?.map((clause) => (
                    <div
                      key={clause.id}
                      className={`clause-card ${expandedClause === clause.id ? 'expanded' : ''}`}
                    >
                      <div className="clause-card-header" onClick={() => toggleClause(clause.id)}>
                        <div className="clause-card-left">
                          <span className={`badge badge-risk-${clause.riskLevel}`}>
                            {clause.riskLevel.toUpperCase()}
                          </span>
                          <span className="clause-type-badge badge badge-primary">{clause.type}</span>
                        </div>
                        <HiOutlineChevronDown className="clause-expand-icon" />
                      </div>

                      {expandedClause === clause.id && (
                        <div className="clause-card-body" style={{ display: 'block' }}>
                          <div className="clause-original">{clause.originalText}</div>

                          <div className="clause-explanation-header">
                            <span className="clause-explanation-title">Plain Language</span>
                            <div className="explanation-level-toggle">
                              {['beginner', 'intermediate', 'expert'].map(level => (
                                <button
                                  key={level}
                                  className={`explanation-level-btn ${explanationLevel === level ? 'active' : ''}`}
                                  onClick={() => setExplanationLevel(level)}
                                >
                                  {level.charAt(0).toUpperCase() + level.slice(1)}
                                </button>
                              ))}
                            </div>
                          </div>
                          <p className="clause-explanation-text">
                            {clause.explanations[explanationLevel]}
                          </p>

                          {clause.riskReason && (
                            <div className="clause-risk-reason">
                              <HiOutlineExclamation className="clause-risk-reason-icon" size={16} />
                              <div>
                                <strong>Why this is risky: </strong>
                                {clause.riskReason}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Traps Tab */}
              {activeTab === 'Traps' && (
                <motion.div className="traps-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'hsl(var(--risk-high) / 0.05)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <HiOutlineShieldExclamation size={18} style={{ color: 'hsl(var(--risk-high))', flexShrink: 0 }} />
                    {analysis.traps?.length || 0} hidden traps detected in this contract
                  </div>
                  {analysis.traps?.map((trap) => (
                    <div key={trap.id} className="trap-card">
                      <div className="trap-card-header">
                        <div className="trap-icon">
                          <HiOutlineExclamation />
                        </div>
                        <div>
                          <div className="trap-title">{trap.type}</div>
                        </div>
                        <span className={`badge badge-risk-${trap.severity} trap-severity`}>
                          {trap.severity.toUpperCase()}
                        </span>
                      </div>
                      <p className="trap-description">{trap.description}</p>
                      <div className="trap-clause-ref">📎 {trap.clauseRef}</div>
                      {trap.recommendation && (
                        <div className="gap-recommendation" style={{ marginTop: 'var(--space-3)' }}>
                          <strong>💡 Recommendation:</strong> {trap.recommendation}
                        </div>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Gaps Tab */}
              {activeTab === 'Gaps' && (
                <motion.div className="gaps-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div style={{ padding: 'var(--space-3) var(--space-4)', background: 'hsl(var(--risk-medium) / 0.05)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                    <HiOutlineLightBulb size={18} style={{ color: 'hsl(var(--risk-medium))', flexShrink: 0 }} />
                    {analysis.gaps?.length || 0} missing protections identified
                  </div>
                  {analysis.gaps?.map((gap) => (
                    <div key={gap.id} className="gap-card">
                      <div className="gap-card-header">
                        <HiOutlineShieldExclamation className="gap-icon" />
                        <span className="gap-title">{gap.title}</span>
                      </div>
                      <p className="gap-description">{gap.description}</p>
                      <div className="gap-recommendation">
                        <strong>Recommendation:</strong> {gap.recommendation}
                      </div>
                    </div>
                  ))}
                </motion.div>
              )}

              {/* Explain Tab */}
              {activeTab === 'Explain' && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div style={{ marginBottom: 'var(--space-6)' }}>
                    <h4 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
                      Explanation Level
                    </h4>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', marginBottom: 'var(--space-4)' }}>
                      Choose how detailed you want the explanations to be.
                    </p>
                    <div className="tabs" style={{ width: 'fit-content' }}>
                      {['beginner', 'intermediate', 'expert'].map(level => (
                        <button
                          key={level}
                          className={`tab ${explanationLevel === level ? 'active' : ''}`}
                          onClick={() => setExplanationLevel(level)}
                        >
                          {level === 'beginner' ? '🟢 Beginner' : level === 'intermediate' ? '🟡 Intermediate' : '🔴 Expert'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="clauses-list">
                    {analysis.clauses?.map((clause) => (
                      <div key={clause.id} className="card" style={{ padding: 'var(--space-4)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
                          <span className={`badge badge-risk-${clause.riskLevel}`}>{clause.riskLevel.toUpperCase()}</span>
                          <span className="badge badge-primary">{clause.type}</span>
                        </div>
                        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>
                          {clause.explanations[explanationLevel]}
                        </p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>

        {/* Floating Chat Button */}
        <Link to={`/chat/${id || '1'}`} className="floating-chat-btn" id="floating-chat-btn" aria-label="Open Q&A Chat">
          <HiOutlineChatAlt2 size={24} />
        </Link>
      </div>
    </div>
  );
}
