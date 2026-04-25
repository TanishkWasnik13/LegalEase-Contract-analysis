import { motion } from 'framer-motion';
import { HiOutlineUser, HiOutlineShieldCheck, HiOutlineLogout, HiOutlineBell, HiOutlineColorSwatch, HiOutlineLockClosed, HiOutlinePencilAlt, HiOutlineKey } from 'react-icons/hi';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

const preferenceItems = [
  {
    icon: HiOutlineBell,
    title: 'Notifications',
    description: 'Control contract alerts, reminders, and product updates.',
  },
  {
    icon: HiOutlineColorSwatch,
    title: 'Appearance',
    description: 'Keep the current theme or switch between light and dark mode.',
  },
  {
    icon: HiOutlineLockClosed,
    title: 'Security',
    description: 'Review your active session and password protection settings.',
  },
];

const settingsSections = [
  { id: 'profile', label: 'Profile' },
  { id: 'preferences', label: 'Preferences' },
  { id: 'security', label: 'Security' },
  { id: 'session', label: 'Session' },
];

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const summaryFacts = [
    { label: 'Role', value: user?.role || 'individual' },
    { label: 'Theme', value: theme },
    { label: 'Access', value: 'Protected' },
  ];

  return (
    <div className="page-shell settings-page">
      <div className="page-hero settings-hero">
        <div>
          <span className="page-kicker">Account</span>
          <h1>Settings</h1>
          <p>Control your profile, appearance, security, and session from one organized place.</p>
        </div>

        <div className="settings-hero-card card-glass">
          <div className="settings-hero-card-top">
            <div className="settings-avatar">{user?.initials || <HiOutlineUser />}</div>
            <div>
              <h2>{user?.name || 'Your profile'}</h2>
              <p>{user?.email}</p>
            </div>
          </div>

          <div className="settings-hero-facts">
            {summaryFacts.map((item) => (
              <div key={item.label} className="settings-hero-fact">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="settings-layout">
        <motion.aside
          className="card-glass settings-nav"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <div className="settings-nav-title">Settings menu</div>
          {settingsSections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="settings-nav-link">
              {section.label}
            </a>
          ))}
        </motion.aside>

        <div className="settings-content-stack">
          <motion.section
            id="profile"
            className="card-glass settings-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.05 }}
          >
            <div className="settings-section-header">
              <HiOutlinePencilAlt />
              <div>
                <h3>Profile</h3>
                <p>Review the account details tied to your workspace.</p>
              </div>
            </div>

            <div className="settings-summary-grid settings-summary-grid-wide">
              <div className="settings-summary-item">
                <span>Name </span>
                <strong>{user?.name || 'No name set'}</strong>
              </div>
              <div className="settings-summary-item">
                <span>Email </span>
                <strong>{user?.email || 'No email set'}</strong>
              </div>
              <div className="settings-summary-item">
                <span>Role </span>
                <strong>{user?.role || 'individual'}</strong>
              </div>
            </div>
          </motion.section>

          <motion.section
            id="preferences"
            className="card-glass settings-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.08 }}
          >
            <div className="settings-section-header">
              <HiOutlineShieldCheck />
              <div>
                <h3>Preferences</h3>
                <p>Adjust how LegalEase looks and communicates with you.</p>
              </div>
            </div>

            <div className="settings-preference-list">
              {preferenceItems.map((item) => (
                <div className="settings-preference-item" key={item.title}>
                  <span className="settings-preference-icon">
                    <item.icon size={18} />
                  </span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="settings-actions-row">
              <button type="button" className="btn btn-secondary" onClick={toggleTheme}>
                Toggle Theme
              </button>
              <div className="settings-theme-pill">Current: {theme}</div>
            </div>
          </motion.section>

          <motion.section
            id="security"
            className="card-glass settings-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.11 }}
          >
            <div className="settings-section-header">
              <HiOutlineLockClosed />
              <div>
                <h3>Security</h3>
                <p>Your account is protected with the current login session.</p>
              </div>
            </div>

            <div className="settings-security-grid">
              <div className="settings-security-item">
                <span className="settings-security-label">Access</span>
                <strong>Authenticated</strong>
              </div>
              <div className="settings-security-item">
                <span className="settings-security-label">Password</span>
                <strong>Managed externally</strong>
              </div>
              <div className="settings-security-item">
                <span className="settings-security-label">Session</span>
                <strong>Active now</strong>
              </div>
            </div>
          </motion.section>

          <motion.section
            id="session"
            className="card-glass settings-card settings-danger-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.14 }}
          >
            <div className="settings-section-header">
              <HiOutlineLogout />
              <div>
                <h3>Session</h3>
                <p>Log out when you finish using this device.</p>
              </div>
            </div>

            <p className="settings-danger-copy">
              Logging out clears the current session token and returns you to the sign-in screen.
            </p>

            <button type="button" className="btn btn-danger" onClick={logout}>
              Logout
            </button>
          </motion.section>
        </div>
      </div>
    </div>
  );
}
