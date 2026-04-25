import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContracts } from '../context/ContractContext';
import { useAuth } from '../context/AuthContext';
import RiskChart from '../components/charts/RiskChart';
import ScoreGauge from '../components/charts/ScoreGauge';
import ComparisonChart from '../components/charts/ComparisonChart';
import {
  HiOutlineDocumentText,
  HiOutlineExclamation,
  HiOutlineChartBar,
  HiOutlineTrendingUp,
  HiOutlineEye,
  HiOutlineTrash,
  HiOutlineUpload,
  HiOutlineClock,
  HiOutlineSparkles,
  HiOutlineLightBulb,
  HiOutlineArrowRight,
  HiOutlineShieldCheck,
} from 'react-icons/hi';
import { formatDate, getRiskLevel, getRiskLabel, timeAgo } from '../utils/helpers';
import { mockDashboardStats, mockActivities } from '../utils/mockData';
import '../styles/dashboard.css';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Dashboard() {
  const { contracts, setUploadModalOpen, deleteContract } = useContracts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const stats = mockDashboardStats;

  const analyzedContracts = contracts.filter((contract) => contract.riskScore !== null);
  const averageRisk = analyzedContracts.length
    ? Math.round(
      analyzedContracts.reduce((total, contract) => total + contract.riskScore, 0) / analyzedContracts.length,
    )
    : stats.avgRiskScore;

  const highRiskCount = analyzedContracts.filter((contract) => contract.riskScore >= 70).length;
  const mediumRiskCount = analyzedContracts.filter((contract) => contract.riskScore >= 40 && contract.riskScore < 70).length;
  const lowRiskCount = analyzedContracts.filter((contract) => contract.riskScore < 40).length;

  const latestContract = contracts[0];
  const trendDirection = averageRisk > 60 ? 'down' : 'up';

  const statsCards = [
    {
      icon: HiOutlineDocumentText,
      iconBg: 'linear-gradient(135deg, hsl(212 88% 52% / 0.16), hsl(196 100% 45% / 0.16))',
      iconColor: 'hsl(208 92% 42%)',
      value: stats.totalContracts,
      label: 'Total Contracts',
      trend: '+3 this month',
      trendType: 'up',
    },
    {
      icon: HiOutlineChartBar,
      iconBg: 'linear-gradient(135deg, hsl(39 100% 52% / 0.16), hsl(20 96% 58% / 0.16))',
      iconColor: 'hsl(24 90% 44%)',
      value: averageRisk,
      label: 'Portfolio Risk',
      trend: trendDirection === 'down' ? 'Improving trend' : 'Stable trend',
      trendType: trendDirection,
    },
    {
      icon: HiOutlineExclamation,
      iconBg: 'linear-gradient(135deg, hsl(0 84% 60% / 0.14), hsl(14 92% 58% / 0.14))',
      iconColor: 'hsl(1 75% 52%)',
      value: highRiskCount || stats.highRiskClauses,
      label: 'Urgent Contracts',
      trend: 'Needs review',
      trendType: 'up',
    },
    {
      icon: HiOutlineTrendingUp,
      iconBg: 'linear-gradient(135deg, hsl(156 63% 38% / 0.14), hsl(176 76% 40% / 0.14))',
      iconColor: 'hsl(160 74% 32%)',
      value: `${stats.contractsThisMonth}`,
      label: 'Reviewed This Month',
      trend: 'On schedule',
      trendType: 'up',
    },
  ];

  const snapshotData = {
    contractA: {
      financial: averageRisk,
      legal: Math.min(100, averageRisk + 8),
      flexibility: Math.max(0, averageRisk - 12),
    },
    contractB: {
      financial: 42,
      legal: 46,
      flexibility: 51,
    },
  };

  return (
    <div className="dashboard-layout" id="dashboard-page">
      <div className="dashboard-content">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        >
          <motion.div className="dashboard-hero card-glass" variants={fadeInUp}>
            <div className="dashboard-hero-bg" aria-hidden="true" />
            <div className="dashboard-hero-content">
              <span className="dashboard-kicker">
                <HiOutlineSparkles size={14} />
                Legal Intelligence Cockpit
              </span>
              <div className="dashboard-greeting">
                <h1>Welcome back, {user?.name?.split(' ')[0] || 'User'}.</h1>
                <p>
                  Manage uploads, identify risky agreements quickly, and move from review to action with a cleaner command center.
                </p>
              </div>

              <div className="dashboard-hero-badges">
                <span className="dashboard-chip">{contracts.length} contracts tracked</span>
                <span className="dashboard-chip dashboard-chip-warm">{highRiskCount} urgent contracts</span>
                <span className="dashboard-chip dashboard-chip-cool">{lowRiskCount} low-risk contracts</span>
              </div>
            </div>

            <div className="dashboard-hero-actions">
              <button
                className="btn btn-primary"
                onClick={() => setUploadModalOpen(true)}
                id="dashboard-upload-btn"
              >
                <HiOutlineUpload size={18} />
                Upload Contract
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate('/compare')}
              >
                Compare Contracts
                <HiOutlineArrowRight size={16} />
              </button>
            </div>
          </motion.div>

          <motion.div className="dashboard-header" variants={fadeInUp}>
            <div className="dashboard-section-heading">
              <h2>Overview</h2>
              <p>Live portfolio health, risk concentration, and activity pulses.</p>
            </div>
          </motion.div>

          <motion.div className="stats-grid enhanced-stats-grid" variants={fadeInUp}>
            {statsCards.map((stat, index) => (
              <motion.div
                className="stat-card card-glass card-glass-hover"
                key={index}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
              >
                <div className="stat-card-header">
                  <div
                    className="stat-card-icon"
                    style={{ background: stat.iconBg, color: stat.iconColor }}
                  >
                    <stat.icon />
                  </div>
                  <span className={`stat-card-trend ${stat.trendType === 'up' ? 'trend-up' : 'trend-down'}`}>
                    {stat.trend}
                  </span>
                </div>
                <div className="stat-card-value">{stat.value}</div>
                <div className="stat-card-label">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div className="dashboard-insights-grid" variants={fadeInUp}>
            <div className="dashboard-insight-card card-glass card-glass-hover">
              <div className="dashboard-insight-head">
                <h3 className="table-title">Risk Posture</h3>
                <span className={`badge badge-dot badge-risk-${getRiskLevel(averageRisk)}`}>
                  {getRiskLabel(averageRisk)}
                </span>
              </div>
              <div className="dashboard-gauge-wrap">
                <ScoreGauge score={averageRisk} size={170} strokeWidth={12} label="Risk Score" />
                <div className="dashboard-insight-metrics">
                  <div>
                    <span>High</span>
                    <strong>{highRiskCount}</strong>
                  </div>
                  <div>
                    <span>Medium</span>
                    <strong>{mediumRiskCount}</strong>
                  </div>
                  <div>
                    <span>Low</span>
                    <strong>{lowRiskCount}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="dashboard-insight-card card-glass card-glass-hover">
              <div className="dashboard-insight-head">
                <h3 className="table-title">Performance Snapshot</h3>
                <span className="dashboard-mini-tag">Current vs benchmark</span>
              </div>
              <ComparisonChart contractA={snapshotData.contractA} contractB={snapshotData.contractB} />
            </div>

            <div className="dashboard-insight-card card-glass card-glass-hover dashboard-action-board">
              <div className="dashboard-insight-head">
                <h3 className="table-title">Action Board</h3>
                <HiOutlineLightBulb size={18} />
              </div>

              <div className="dashboard-action-list">
                <button className="dashboard-action-item" onClick={() => navigate('/simulation')}>
                  <span className="dashboard-action-icon"><HiOutlineSparkles size={16} /></span>
                  Run Risk Simulation
                  <HiOutlineArrowRight size={16} />
                </button>
                <button className="dashboard-action-item" onClick={() => navigate('/knowledge-graph')}>
                  <span className="dashboard-action-icon"><HiOutlineChartBar size={16} /></span>
                  Open Knowledge Graph
                  <HiOutlineArrowRight size={16} />
                </button>
                <button className="dashboard-action-item" onClick={() => navigate('/chat/1')}>
                  <span className="dashboard-action-icon"><HiOutlineShieldCheck size={16} /></span>
                  Ask Contract Copilot
                  <HiOutlineArrowRight size={16} />
                </button>
              </div>

              {latestContract && (
                <div className="dashboard-latest-contract">
                  <p>Latest upload</p>
                  <strong>{latestContract.fileName}</strong>
                  <span>{timeAgo(latestContract.uploadedAt)}</span>
                </div>
              )}
            </div>
          </motion.div>

          <motion.div className="dashboard-grid" variants={fadeInUp}>
            <div className="contracts-table-container card-glass card-glass-hover">
              <div className="table-header">
                <h3 className="table-title">Recent Contracts</h3>
                <button className="btn btn-ghost btn-sm" onClick={() => setUploadModalOpen(true)}>
                  Upload Another
                </button>
              </div>
              <table className="contracts-table" id="contracts-table">
                <thead>
                  <tr>
                    <th>Contract</th>
                    <th>Type</th>
                    <th>Risk Score</th>
                    <th>Clauses</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {contracts.slice(0, 5).map((contract) => (
                    <tr key={contract.id} onClick={() => navigate(`/analysis/${contract.id}`)}>
                      <td>
                        <div className="contract-name-cell">
                          <div className="contract-file-icon">
                            <HiOutlineDocumentText />
                          </div>
                          <div>
                            <div className="contract-title">{contract.fileName}</div>
                            <div className="contract-date">{contract.fileSize}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-primary">{contract.type}</span>
                      </td>
                      <td>
                        {contract.riskScore !== null ? (
                          <span className={`badge badge-dot badge-risk-${getRiskLevel(contract.riskScore)}`}>
                            {contract.riskScore}/100
                          </span>
                        ) : (
                          <span className="badge badge-primary">Analyzing...</span>
                        )}
                      </td>
                      <td>{contract.clauseCount || '-'}</td>
                      <td>{formatDate(contract.uploadedAt)}</td>
                      <td>
                        <div className="contract-row-actions">
                          <button
                            className="btn btn-ghost btn-sm btn-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/analysis/${contract.id}`);
                            }}
                            aria-label="View analysis"
                          >
                            <HiOutlineEye size={16} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm btn-icon"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteContract(contract.id);
                            }}
                            aria-label="Delete contract"
                          >
                            <HiOutlineTrash size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="dashboard-right-stack">
              <div className="risk-distribution card-glass card-glass-hover">
                <h3 className="table-title" style={{ marginBottom: 'var(--space-2)' }}>Risk Distribution</h3>
                <RiskChart data={{ high: highRiskCount, medium: mediumRiskCount, low: lowRiskCount }} />
                <div className="risk-legend">
                  {[
                    { label: 'High Risk', color: 'hsl(0, 84%, 60%)', value: highRiskCount },
                    { label: 'Medium Risk', color: 'hsl(38, 92%, 50%)', value: mediumRiskCount },
                    { label: 'Low Risk', color: 'hsl(152, 69%, 40%)', value: lowRiskCount },
                  ].map((item, i) => (
                    <div key={i} className="risk-legend-item">
                      <span className="risk-legend-label">
                        <span className="risk-legend-dot" style={{ background: item.color }} />
                        {item.label}
                      </span>
                      <span className="risk-legend-value">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="activity-section card-glass card-glass-hover">
                <h3 className="table-title">Recent Activity</h3>
                <div className="activity-list">
                  {mockActivities.map((activity) => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-dot" style={{ background: activity.color }} />
                      <div className="activity-content">
                        <p className="activity-text" dangerouslySetInnerHTML={{ __html: activity.text }} />
                        <span className="activity-time">
                          <HiOutlineClock size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                          {activity.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
