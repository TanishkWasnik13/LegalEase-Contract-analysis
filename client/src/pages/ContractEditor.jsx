import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineShieldCheck,
  HiOutlineLightBulb,
  HiOutlineExclamation,
  HiOutlineCheck,
  HiOutlineX,
  HiOutlinePencil,
  HiOutlineSparkles,
} from 'react-icons/hi';
import '../styles/features.css';

const mockSuggestions = [
  {
    id: 's1',
    type: 'safety',
    label: 'Safety Improvement',
    icon: HiOutlineShieldCheck,
    original: 'No refunds will be provided under any circumstances, regardless of the quality of service delivered.',
    improved: 'Refunds may be requested within 14 days of service delivery if the service materially fails to meet the specifications outlined in this agreement.',
    reason: 'The original "no refunds" clause is consumer-unfriendly and may be unenforceable in many jurisdictions. Adding a reasonable refund window protects both parties.',
    lineRef: 'Section 5, Paragraph 2',
  },
  {
    id: 's2',
    type: 'clarity',
    label: 'Clarity Enhancement',
    icon: HiOutlineLightBulb,
    original: 'The Company reserves the right to modify these terms and conditions at any time without notice.',
    improved: 'The Company may modify these terms with at least 30 days written notice. Material changes require mutual agreement. Continued use after the notice period constitutes acceptance.',
    reason: 'Unilateral modification without notice creates legal uncertainty. Adding a notice period and consent mechanism makes the clause clearer and fairer.',
    lineRef: 'Section 12, Paragraph 1',
  },
  {
    id: 's3',
    type: 'protection',
    label: 'Missing Protection',
    icon: HiOutlineExclamation,
    original: '(Not present in contract)',
    improved: 'Either party may terminate this agreement with 30 days written notice. Upon termination, all confidential information shall be returned or destroyed within 15 business days.',
    reason: 'This contract lacks a termination clause. Without one, either party may be locked into the agreement indefinitely. This suggested clause provides mutual termination rights.',
    lineRef: 'Suggested: New Section 8',
  },
  {
    id: 's4',
    type: 'safety',
    label: 'Penalty Reduction',
    icon: HiOutlineShieldCheck,
    original: 'Late payments shall incur a penalty of 18% per annum compounded monthly, with all collection costs borne by the defaulting party.',
    improved: 'Late payments shall incur a fee of 1.5% per month (simple interest). Collection costs shall be shared equally between parties, capped at $5,000.',
    reason: '18% compound interest is significantly above market standard and may be deemed unconscionable. Reducing to 1.5% simple interest and capping costs is industry standard.',
    lineRef: 'Section 3, Paragraph 4',
  },
  {
    id: 's5',
    type: 'protection',
    label: 'Data Protection Clause',
    icon: HiOutlineExclamation,
    original: '(Not present in contract)',
    improved: 'Both parties shall comply with applicable data protection laws including GDPR and CCPA. Personal data shall be processed only for purposes specified in this agreement. Each party shall implement appropriate technical and organizational security measures.',
    reason: 'No data protection provisions exist. This is a significant compliance gap for any agreement involving data handling.',
    lineRef: 'Suggested: New Section 15',
  },
];

const sampleContractText = `SERVICES AGREEMENT

This Services Agreement ("Agreement") is entered into as of the date of last signature below.

1. SERVICES
The Provider shall perform the services described in Exhibit A (the "Services") in a professional and workmanlike manner.

2. PAYMENT
Payment is due within 15 days of invoice date. Late payments shall incur a penalty of 18% per annum compounded monthly, with all collection costs, including attorney fees, borne by the defaulting party.

3. TERM
This agreement shall commence on the Effective Date and continue for a period of twelve (12) months. The agreement shall automatically renew for successive one-year terms unless either party provides written notice of non-renewal at least 90 days prior.

4. CONFIDENTIALITY
Both parties agree to maintain the confidentiality of all proprietary information shared during the term of this agreement.

5. REFUND POLICY
No refunds will be provided under any circumstances, regardless of the quality of service delivered.

6. LIMITATION OF LIABILITY
The Provider's total liability under this agreement shall not exceed the fees paid in the three (3) months preceding the claim.

7. GOVERNING LAW
This agreement shall be governed by and construed in accordance with the laws of the State of Delaware.

8. ENTIRE AGREEMENT
This Agreement constitutes the entire agreement between the parties.`;

export default function ContractEditor() {
  const [contractText, setContractText] = useState(sampleContractText);
  const [appliedSuggestions, setAppliedSuggestions] = useState(new Set());
  const [dismissedSuggestions, setDismissedSuggestions] = useState(new Set());

  const activeSuggestions = mockSuggestions.filter(
    s => !appliedSuggestions.has(s.id) && !dismissedSuggestions.has(s.id)
  );

  const applySuggestion = (suggestion) => {
    if (suggestion.original !== '(Not present in contract)') {
      setContractText(prev => prev.replace(suggestion.original, suggestion.improved));
    } else {
      setContractText(prev => prev + '\n\n' + suggestion.improved);
    }
    setAppliedSuggestions(prev => new Set([...prev, suggestion.id]));
  };

  const dismissSuggestion = (id) => {
    setDismissedSuggestions(prev => new Set([...prev, id]));
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'safety': return 'hsl(var(--risk-high))';
      case 'clarity': return 'hsl(var(--info))';
      case 'protection': return 'hsl(var(--risk-medium))';
      default: return 'var(--text-tertiary)';
    }
  };

  return (
    <div className="editor-page" id="contract-editor-page">
      <div className="editor-content">
        {/* Header */}
        <div className="editor-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <HiOutlinePencil size={20} style={{ color: 'hsl(var(--primary-500))' }} />
            <div>
              <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 700 }}>AI Contract Editor</h3>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>Real-time editing suggestions powered by AI</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span className="badge badge-primary">
              <HiOutlineSparkles size={12} />
              {activeSuggestions.length} suggestions
            </span>
            <span className="badge badge-risk-low">
              {appliedSuggestions.size} applied
            </span>
          </div>
        </div>

        {/* Split View */}
        <div className="editor-split">
          {/* Left: Editor */}
          <div className="editor-panel">
            <div className="editor-toolbar">
              <HiOutlinePencil size={14} style={{ color: 'var(--text-tertiary)' }} />
              <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Contract Text</span>
              <span style={{ marginLeft: 'auto', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                {contractText.split(/\s+/).length} words
              </span>
            </div>
            <div className="editor-textarea-container">
              <textarea
                className="editor-textarea"
                value={contractText}
                onChange={(e) => setContractText(e.target.value)}
                spellCheck={false}
                id="contract-editor-textarea"
              />
            </div>
          </div>

          {/* Right: Suggestions */}
          <div className="suggestions-panel">
            <div className="suggestions-header">
              <h3>
                <HiOutlineSparkles size={16} style={{ verticalAlign: 'middle', marginRight: '6px', color: 'hsl(var(--primary-500))' }} />
                AI Suggestions
              </h3>
              <span className="suggestions-count">{activeSuggestions.length}</span>
            </div>

            <div className="suggestions-list">
              {activeSuggestions.length === 0 ? (
                <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
                  <div style={{ fontSize: '2rem' }}>🎉</div>
                  <p className="empty-state-title">All suggestions handled!</p>
                  <p className="empty-state-description">Your contract is now significantly improved.</p>
                </div>
              ) : (
                activeSuggestions.map((suggestion, index) => (
                  <motion.div
                    key={suggestion.id}
                    className={`suggestion-card suggestion-type-${suggestion.type}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <div className="suggestion-card-header">
                      <div className="suggestion-type-icon">
                        <suggestion.icon size={14} />
                      </div>
                      <span className="suggestion-label" style={{ color: getTypeColor(suggestion.type) }}>
                        {suggestion.label}
                      </span>
                      <span style={{ fontSize: '10px', color: 'var(--text-tertiary)' }}>
                        {suggestion.lineRef}
                      </span>
                    </div>
                    <div className="suggestion-card-body">
                      {suggestion.original !== '(Not present in contract)' && (
                        <div className="suggestion-original">{suggestion.original}</div>
                      )}
                      <div className="suggestion-improved">{suggestion.improved}</div>
                      <div className="suggestion-reason">💡 {suggestion.reason}</div>
                      <div className="suggestion-actions">
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => applySuggestion(suggestion)}
                          style={{ flex: 1 }}
                        >
                          <HiOutlineCheck size={14} />
                          Apply
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => dismissSuggestion(suggestion.id)}
                        >
                          <HiOutlineX size={14} />
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
