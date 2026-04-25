import { motion } from 'framer-motion';
import {
  HiOutlineDocumentText,
  HiOutlineExclamation,
  HiOutlineChartBar,
  HiOutlineTrendingUp,
  HiOutlineClock,
  HiOutlineCalendar,
  HiOutlineEye,
  HiOutlineUserGroup,
  HiOutlineAnnotation,
  HiOutlineUpload,
} from 'react-icons/hi';
import ScoreGauge from '../components/charts/ScoreGauge';
import RiskChart from '../components/charts/RiskChart';
import { formatDate, getRiskLevel, timeAgo } from '../utils/helpers';
import '../styles/dashboard.css';
import '../styles/advisorDashboard.css';

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const advisorStats = [
  {
    icon: HiOutlineDocumentText,
    iconBg: 'hsl(var(--primary-500) / 0.1)',
    iconColor: 'hsl(var(--primary-500))',
    value: '18',
    label: 'Active Matters',
    trend: '+4 this week',
    trendType: 'up',
  },
  {
    icon: HiOutlineExclamation,
    iconBg: 'hsl(var(--risk-high) / 0.1)',
    iconColor: 'hsl(var(--risk-high))',
    value: '6',
    label: 'Urgent Reviews',
    trend: '2 due today',
    trendType: 'up',
  },
  {
    icon: HiOutlineCalendar,
    iconBg: 'hsl(var(--accent-500) / 0.1)',
    iconColor: 'hsl(var(--accent-500))',
    value: '9',
    label: 'Consultations',
    trend: 'Next 7 days',
    trendType: 'up',
  },
  {
    icon: HiOutlineClock,
    iconBg: 'hsl(var(--risk-low) / 0.1)',
    iconColor: 'hsl(var(--risk-low))',
    value: '1.8h',
    label: 'Avg Response Time',
    trend: '-12% from last week',
    trendType: 'down',
  },
];

const priorityMatters = [
  {
    id: 'm-101',
    client: 'Northstar AI',
    matter: 'Master Services Agreement redlines',
    risk: 88,
    status: 'Client waiting',
    due: '2026-04-06T16:30:00Z',
    tags: ['Auto-renewal', 'Liability', 'Data processing'],
  },
  {
    id: 'm-102',
    client: 'Vertex Health',
    matter: 'HIPAA vendor addendum review',
    risk: 76,
    status: 'In progress',
    due: '2026-04-07T12:00:00Z',
    tags: ['Privacy', 'Security', 'Compliance'],
  },
  {
    id: 'm-103',
    client: 'Halo Retail',
    matter: 'Employment policy update',
    risk: 61,
    status: 'Awaiting docs',
    due: '2026-04-08T09:00:00Z',
    tags: ['Employment', 'Restrictive covenants'],
  },
  {
    id: 'm-104',
    client: 'Meridian Capital',
    matter: 'NDA fallback language',
    risk: 39,
    status: 'Ready to deliver',
    due: '2026-04-06T18:00:00Z',
    tags: ['Confidentiality', 'Term'],
  },
  {
    id: 'm-105',
    client: 'Astra Logistics',
    matter: 'Vendor indemnity review',
    risk: 74,
    status: 'Needs escalation',
    due: '2026-04-06T20:00:00Z',
    tags: ['Indemnity', 'Insurance', 'Termination'],
  },
];

const consultations = [
  {
    id: 'c-1',
    client: 'Northstar AI',
    time: '10:30 AM',
    mode: 'Video call',
    topic: 'Finalize MSA risk positions',
  },
  {
    id: 'c-2',
    client: 'Halo Retail',
    time: '1:00 PM',
    mode: 'Chat review',
    topic: 'Employee agreement cleanup',
  },
  {
    id: 'c-3',
    client: 'Vertex Health',
    time: '3:15 PM',
    mode: 'Video call',
    topic: 'HIPAA / DPA safeguards',
  },
];

const clientPortfolio = [
  {
    name: 'Northstar AI',
    matters: 4,
    avgRisk: 82,
    industry: 'SaaS / AI',
    lastTouch: '2 hours ago',
  },
  {
    name: 'Vertex Health',
    matters: 3,
    avgRisk: 71,
    industry: 'Healthcare',
    lastTouch: 'Today',
  },
  {
    name: 'Halo Retail',
    matters: 5,
    avgRisk: 58,
    industry: 'Retail',
    lastTouch: 'Yesterday',
  },
  {
    name: 'Meridian Capital',
    matters: 2,
    avgRisk: 34,
    industry: 'Finance',
    lastTouch: '3 days ago',
  },
];

const riskMix = {
  high: 7,
  medium: 8,
  low: 5,
};

function getDueLabel(dateString) {
  const dueDate = new Date(dateString);
  const now = new Date();
  const diffMs = dueDate - now;

  if (Number.isNaN(dueDate.getTime())) return 'Due soon';
  if (diffMs <= 0) return 'Overdue';

  const hours = Math.ceil(diffMs / (1000 * 60 * 60));
  if (hours < 24) return `${hours}h left`;

  const days = Math.ceil(hours / 24);
  return `${days}d left`;
}

export default function LegalAdvisorDashboard() {
  const averageExposure = 76;

  return (
    <div className="dashboard-layout advisor-dashboard-layout" id="advisor-dashboard-page">
      <div className="dashboard-content advisor-dashboard-content">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.08 } } }}
        >
          <motion.div className="advisor-hero" variants={fadeInUp}>
            <div>
              <span className="page-kicker">Legal Advisor Workspace</span>
              <h1>Advisor Command Center</h1>
              <p>
                Track client matters, urgent clause reviews, consultation schedules, and portfolio exposure from a single command view.
              </p>

              <div className="advisor-badges">
                <span className="advisor-badge">12 clients</span>
                <span className="advisor-badge">6 urgent reviews</span>
                <span className="advisor-badge">3 meetings today</span>
                <span className="advisor-badge">2.1h avg turnaround</span>
              </div>
            </div>

            <div className="advisor-hero-actions">
              <button className="btn btn-primary" type="button">
                <HiOutlineUpload size={18} />
                Upload Matter
              </button>
              <button className="btn btn-secondary" type="button">
                <HiOutlineAnnotation size={18} />
                Add Advisory Note
              </button>
            </div>
          </motion.div>

          <motion.div className="stats-grid" variants={fadeInUp}>
            {advisorStats.map((stat, index) => (
              <div className="stat-card card-glass card-glass-hover" key={index}>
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
              </div>
            ))}
          </motion.div>

          <motion.div className="dashboard-grid" variants={fadeInUp}>
            <div className="contracts-table-container card-glass card-glass-hover advisor-queue-card">
              <div className="table-header">
                <div>
                  <h3 className="table-title">Priority Review Queue</h3>
                  <p className="advisor-table-note">Sorted by risk, deadline, and client urgency.</p>
                </div>
                <button className="btn btn-ghost btn-sm" type="button">
                  View Full Queue
                </button>
              </div>

              <table className="contracts-table advisor-queue-table" id="advisor-queue-table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Matter</th>
                    <th>Risk</th>
                    <th>Status</th>
                    <th>Due</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {priorityMatters.map((matter) => (
                    <tr key={matter.id}>
                      <td>
                        <div className="advisor-table-primary">
                          <div className="contract-file-icon">
                            <HiOutlineUserGroup />
                          </div>
                          <div>
                            <div className="contract-title">{matter.client}</div>
                            <div className="contract-date">{matter.tags.slice(0, 2).join(' · ')}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="advisor-table-matter">{matter.matter}</div>
                      </td>
                      <td>
                        <span className={`badge badge-dot badge-risk-${getRiskLevel(matter.risk)}`}>
                          {matter.risk}/100
                        </span>
                      </td>
                      <td>
                        <span className="advisor-status-pill">{matter.status}</span>
                      </td>
                      <td>
                        <div className="advisor-due-cell">
                          <span>{formatDate(matter.due)}</span>
                          <span>{getDueLabel(matter.due)}</span>
                        </div>
                      </td>
                      <td>
                        <button className="btn btn-ghost btn-sm btn-icon" type="button" aria-label={`Open ${matter.client}`}>
                          <HiOutlineEye size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="advisor-side-stack">
              <div className="risk-distribution card-glass card-glass-hover advisor-exposure-card">
                <div className="advisor-exposure-header">
                  <div>
                    <h3 className="table-title">Portfolio Exposure</h3>
                    <p className="advisor-table-note">Average risk across active client matters.</p>
                  </div>
                  <span className="advisor-score-chip">{averageExposure}/100</span>
                </div>

                <ScoreGauge score={averageExposure} label="Avg Exposure" size={170} strokeWidth={12} />
                <RiskChart data={riskMix} />

                <div className="risk-legend advisor-legend">
                  {[
                    { label: 'High Risk', value: riskMix.high, color: 'hsl(0, 84%, 60%)' },
                    { label: 'Medium Risk', value: riskMix.medium, color: 'hsl(38, 92%, 50%)' },
                    { label: 'Low Risk', value: riskMix.low, color: 'hsl(152, 69%, 40%)' },
                  ].map((item) => (
                    <div key={item.label} className="risk-legend-item">
                      <span className="risk-legend-label">
                        <span className="risk-legend-dot" style={{ background: item.color }} />
                        {item.label}
                      </span>
                      <span className="risk-legend-value">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="advisor-alert-panel card-glass card-glass-hover">
                <div className="table-header advisor-alert-header">
                  <div>
                    <h3 className="table-title">Critical Alerts</h3>
                    <p className="advisor-table-note">Items that need immediate judgment or escalation.</p>
                  </div>
                </div>

                <div className="advisor-alert-list">
                  {[
                    {
                      title: 'Northstar AI MSA includes unbounded indemnity language',
                      meta: 'Client response pending · Due today',
                      tone: 'high',
                    },
                    {
                      title: 'Vertex Health vendor addendum lacks breach timing language',
                      meta: 'Draft redlines ready · Needs review',
                      tone: 'medium',
                    },
                    {
                      title: 'Meridian Capital NDA is ready for delivery',
                      meta: 'Low risk · Send final copy',
                      tone: 'low',
                    },
                  ].map((alert) => (
                    <div key={alert.title} className="advisor-alert-item">
                      <span className={`advisor-alert-dot advisor-alert-${alert.tone}`} />
                      <div>
                        <div className="advisor-alert-title">{alert.title}</div>
                        <div className="advisor-alert-meta">{alert.meta}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div className="dashboard-grid advisor-bottom-grid" variants={fadeInUp}>
            <div className="advisor-panel card-glass card-glass-hover">
              <div className="table-header">
                <div>
                  <h3 className="table-title">Consultation Schedule</h3>
                  <p className="advisor-table-note">Today’s confirmed calls and chat reviews.</p>
                </div>
              </div>

              <div className="activity-list advisor-schedule-list">
                {consultations.map((consultation) => (
                  <div key={consultation.id} className="activity-item">
                    <div className="activity-dot" style={{ background: 'hsl(var(--primary-500))' }} />
                    <div className="activity-content">
                      <p className="activity-text">
                        <strong>{consultation.client}</strong> · {consultation.topic}
                      </p>
                      <span className="activity-time">
                        <HiOutlineCalendar size={12} style={{ marginRight: '4px', verticalAlign: 'middle' }} />
                        {consultation.time} · {consultation.mode}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="advisor-panel card-glass card-glass-hover">
              <div className="table-header">
                <div>
                  <h3 className="table-title">Client Portfolio</h3>
                  <p className="advisor-table-note">Client health, matter count, and last touchpoint.</p>
                </div>
              </div>

              <div className="advisor-client-grid">
                {clientPortfolio.map((client) => (
                  <div key={client.name} className="advisor-client-card">
                    <div className="advisor-client-top">
                      <div>
                        <div className="advisor-client-name">{client.name}</div>
                        <div className="advisor-client-industry">{client.industry}</div>
                      </div>
                      <span className="advisor-score-chip">{client.avgRisk}/100</span>
                    </div>

                    <div className="advisor-client-metrics">
                      <div>
                        <span>Open matters</span>
                        <strong>{client.matters}</strong>
                      </div>
                      <div>
                        <span>Last touch</span>
                        <strong>{client.lastTouch}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
