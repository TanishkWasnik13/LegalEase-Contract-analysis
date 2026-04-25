import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  HiOutlineLightningBolt,
  HiOutlineExclamation,
  HiOutlineCash,
  HiOutlineBan,
  HiOutlineClock,
  HiOutlineShieldExclamation,
} from 'react-icons/hi';
import '../styles/features.css';

const presetScenarios = [
  'What happens if I cancel after 2 months?',
  'What if I miss a payment by 30 days?',
  'What if the provider fails to deliver?',
  'What if I want to switch vendors mid-contract?',
  'What if both parties disagree on a clause?',
  'What are the costs if I break the NDA?',
];

const mockSimulationResults = {
  'What happens if I cancel after 2 months?': {
    scenario: 'Early Termination — After 2 Months',
    icon: HiOutlineBan,
    iconBg: 'hsl(var(--risk-high) / 0.1)',
    iconColor: 'hsl(var(--risk-high))',
    summary: 'Based on the contract terms, early termination after 2 months would trigger significant penalties and a complex exit process.',
    consequences: [
      {
        icon: '💰',
        title: 'Financial Impact',
        detail: 'You cannot terminate for convenience. Only the Provider can. Your only option is to claim "material breach," which requires documented evidence.',
        severity: 'high',
      },
      {
        icon: '⏱️',
        title: 'Timeline',
        detail: 'If you claim material breach: 90 days written notice + 60 days cure period = 150 days minimum before exit. Total contract time: ~7 months.',
        severity: 'high',
      },
      {
        icon: '📋',
        title: 'Remaining Obligations',
        detail: 'You would still owe full payment for the 150-day notice period. At current rates, this could total approximately $15,000–$25,000.',
        severity: 'medium',
      },
      {
        icon: '🔒',
        title: 'Confidentiality',
        detail: 'Confidentiality obligations survive for 3 years after termination. You cannot share contract details or proprietary information.',
        severity: 'low',
      },
      {
        icon: '⚖️',
        title: 'Legal Risk',
        detail: 'No dispute resolution mechanism exists. Any disagreement would escalate directly to litigation under Delaware law.',
        severity: 'high',
      },
    ],
    recommendation: 'Negotiate mutual convenience termination rights with 30-day notice before signing. The current terms heavily favor the provider.',
    riskImpact: { financial: 85, legal: 72, flexibility: 90 },
  },
  'What if I miss a payment by 30 days?': {
    scenario: 'Late Payment — 30 Days Overdue',
    icon: HiOutlineCash,
    iconBg: 'hsl(var(--risk-medium) / 0.1)',
    iconColor: 'hsl(var(--risk-medium))',
    summary: 'A 30-day late payment triggers compound interest penalties and potential collection cost liability.',
    consequences: [
      {
        icon: '💰',
        title: 'Interest Penalty',
        detail: 'At 18% per annum compounded monthly, a $10,000 invoice would accrue approximately $150 in interest for the first month, increasing each month.',
        severity: 'medium',
      },
      {
        icon: '⚖️',
        title: 'Collection Costs',
        detail: 'All collection costs, including attorney fees, are borne entirely by you. This could add $2,000–$10,000 in legal fees.',
        severity: 'high',
      },
      {
        icon: '📋',
        title: 'Breach Risk',
        detail: 'A 30-day late payment could be considered material breach, allowing the Provider to terminate with 30 days notice.',
        severity: 'medium',
      },
      {
        icon: '🔄',
        title: 'Ongoing Impact',
        detail: 'If compounding continues, after 6 months the effective interest rate becomes approximately 19.6% — well above the stated 18% nominal rate.',
        severity: 'medium',
      },
    ],
    recommendation: 'Negotiate payment terms to Net-30 with 1.5% simple monthly interest and a 15-day grace period before penalties apply.',
    riskImpact: { financial: 78, legal: 55, flexibility: 40 },
  },
};

const defaultResult = {
  scenario: 'Custom Scenario Analysis',
  icon: HiOutlineLightningBolt,
  iconBg: 'hsl(var(--primary-500) / 0.1)',
  iconColor: 'hsl(var(--primary-500))',
  summary: 'Based on the contract clauses, this scenario would have moderate to high impact depending on the specific circumstances.',
  consequences: [
    {
      icon: '📊',
      title: 'Risk Assessment',
      detail: 'This scenario triggers multiple contract clauses. The overall risk depends on timing, documented communications, and applicable jurisdiction.',
      severity: 'medium',
    },
    {
      icon: '💰',
      title: 'Financial Exposure',
      detail: 'Based on the payment terms and liability caps, potential financial exposure ranges from 3 months of fees to the full remaining contract value.',
      severity: 'high',
    },
    {
      icon: '⚖️',
      title: 'Legal Options',
      detail: 'Without a dispute resolution clause, any conflict would need to be resolved through direct negotiation or litigation.',
      severity: 'medium',
    },
  ],
  recommendation: 'Consider consulting a legal advisor for a detailed assessment of this specific scenario and its implications.',
  riskImpact: { financial: 65, legal: 60, flexibility: 55 },
};

export default function RiskSimulation() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const runSimulation = (text) => {
    const q = text || query;
    if (!q.trim()) return;

    setLoading(true);
    setQuery(q);

    setTimeout(() => {
      setResult(mockSimulationResults[q] || defaultResult);
      setLoading(false);
    }, 1500);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'hsl(var(--risk-high))';
      case 'medium': return 'hsl(var(--risk-medium))';
      case 'low': return 'hsl(var(--risk-low))';
      default: return 'var(--text-tertiary)';
    }
  };

  return (
    <div className="simulation-page" id="risk-simulation-page">
      <div className="simulation-content">
        <motion.div
          className="simulation-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 'var(--space-3)' }}>🔮</div>
            <h1 style={{ fontSize: 'var(--text-3xl)', marginBottom: 'var(--space-2)' }}>Risk Simulation Engine</h1>
            <p style={{ color: 'var(--text-tertiary)', maxWidth: '500px', margin: '0 auto' }}>
              Ask "what if" questions and get AI-predicted consequences based on your contract terms
            </p>
          </div>

          {/* Preset Scenarios */}
          <div className="simulation-presets">
            {presetScenarios.map((scenario, i) => (
              <button
                key={i}
                className="simulation-preset"
                onClick={() => runSimulation(scenario)}
              >
                {scenario}
              </button>
            ))}
          </div>

          {/* Custom Input */}
          <div className="simulation-input-area">
            <input
              className="simulation-input"
              placeholder="Ask a 'what if' scenario..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && runSimulation()}
              id="simulation-input"
            />
            <button
              className="btn btn-primary btn-lg"
              onClick={() => runSimulation()}
              disabled={loading || !query.trim()}
              id="simulate-btn"
            >
              {loading ? <span className="btn-spinner" /> : <HiOutlineLightningBolt size={18} />}
              Simulate
            </button>
          </div>

          {/* Loading */}
          {loading && (
            <div className="page-loader" style={{ minHeight: '200px' }}>
              <div className="spinner" />
              <p className="page-loader-text">Running simulation against contract terms...</p>
            </div>
          )}

          {/* Results */}
          {result && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
            >
              <div className="simulation-result">
                <div className="simulation-result-header">
                  <div
                    className="simulation-result-icon"
                    style={{ background: result.iconBg, color: result.iconColor }}
                  >
                    <result.icon />
                  </div>
                  <div>
                    <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>{result.scenario}</h3>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>{result.summary}</p>
                  </div>
                </div>

                {/* Risk Impact Bars */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-4)', margin: 'var(--space-5) 0' }}>
                  {[
                    { label: 'Financial', value: result.riskImpact.financial },
                    { label: 'Legal', value: result.riskImpact.legal },
                    { label: 'Flexibility', value: result.riskImpact.flexibility },
                  ].map((cat) => (
                    <div key={cat.label} style={{ textAlign: 'center', padding: 'var(--space-3)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                      <div style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xl)', fontWeight: 800, color: getSeverityColor(cat.value >= 70 ? 'high' : cat.value >= 40 ? 'medium' : 'low') }}>
                        {cat.value}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>{cat.label} Risk</div>
                    </div>
                  ))}
                </div>

                {/* Consequences */}
                <h4 style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
                  <HiOutlineShieldExclamation size={16} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
                  Predicted Consequences
                </h4>
                <div className="simulation-consequences">
                  {result.consequences.map((c, i) => (
                    <motion.div
                      key={i}
                      className="consequence-item"
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                    >
                      <span className="consequence-icon">{c.icon}</span>
                      <div className="consequence-content">
                        <strong style={{ color: getSeverityColor(c.severity) }}>{c.title}</strong>
                        <span style={{ color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>{c.detail}</span>
                      </div>
                      <span className={`badge badge-risk-${c.severity}`} style={{ flexShrink: 0, alignSelf: 'flex-start' }}>
                        {c.severity.toUpperCase()}
                      </span>
                    </motion.div>
                  ))}
                </div>

                {/* Recommendation */}
                <div style={{ marginTop: 'var(--space-5)', padding: 'var(--space-4)', background: 'hsl(var(--primary-500) / 0.05)', borderLeft: '3px solid hsl(var(--primary-500))', borderRadius: '0 var(--radius-md) var(--radius-md) 0' }}>
                  <strong style={{ fontSize: 'var(--text-sm)', display: 'block', marginBottom: 'var(--space-1)' }}>💡 Recommendation</strong>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--leading-relaxed)' }}>{result.recommendation}</p>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
