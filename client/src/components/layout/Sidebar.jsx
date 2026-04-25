import { NavLink, useLocation } from 'react-router-dom';
import { useContracts } from '../../context/ContractContext';
import { getHomeRoute } from '../../utils/helpers';
import {
  HiOutlineViewGrid,
  HiOutlineDocumentText,
  HiOutlineChatAlt2,
  HiOutlineSwitchHorizontal,
  HiOutlineUpload,
  HiOutlinePencilAlt,
  HiOutlineUserGroup,
  HiOutlineLightningBolt,
  HiOutlineGlobe,
  HiOutlineCog,
  HiOutlineLogout,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { setUploadModalOpen } = useContracts();
  const { logout, user } = useAuth();
  const location = useLocation();

  // Don't show on landing or auth pages
  if (location.pathname === '/' || location.pathname === '/auth') return null;

  const mainNav = [
    { to: getHomeRoute(user?.role), icon: HiOutlineViewGrid, label: 'Dashboard' },
    { to: '/analysis/1', icon: HiOutlineDocumentText, label: 'Analysis' },
    { to: '/chat/1', icon: HiOutlineChatAlt2, label: 'Q&A Chat' },
    { to: '/compare', icon: HiOutlineSwitchHorizontal, label: 'Compare' },
    // { to: '/settings', icon: HiOutlineCog, label: 'Settings' },
  ];

  const advancedNav = [
    { to: '/editor', icon: HiOutlinePencilAlt, label: 'AI Editor' },
    { to: '/advisors', icon: HiOutlineUserGroup, label: 'Legal Advisors' },
    { to: '/simulation', icon: HiOutlineLightningBolt, label: 'Risk Simulator' },
    { to: '/knowledge-graph', icon: HiOutlineGlobe, label: 'Knowledge Graph' },
  ];

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} style={{
        position: 'fixed', inset: 0, background: 'var(--bg-overlay)', zIndex: 'var(--z-above)',
        display: 'block',
      }} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} id="main-sidebar">
        <div>
          <div className="sidebar-section-title">Navigation</div>
          <nav className="sidebar-nav">
            {mainNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="sidebar-link-icon">
                  <item.icon size={20} />
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div>
          <div className="sidebar-section-title">Advanced</div>
          <nav className="sidebar-nav">
            {advancedNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                onClick={onClose}
              >
                <span className="sidebar-link-icon">
                  <item.icon size={20} />
                </span>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <button
              className="sidebar-link"
              onClick={() => { setUploadModalOpen(true); onClose?.(); }}
              style={{ width: '100%', textAlign: 'left' }}
            >
              <span className="sidebar-link-icon">
                <HiOutlineUpload size={20} />
              </span>
              Upload Contract
            </button>
        </div>

        <div>
          <div className="sidebar-section-title">Quick Actions</div>
          <nav className="sidebar-nav">
            {/* <button
              className="sidebar-link"
              onClick={() => { setUploadModalOpen(true); onClose?.(); }}
              style={{ width: '100%', textAlign: 'left' }}
            >
              <span className="sidebar-link-icon">
                <HiOutlineUpload size={20} />
              </span>
              Upload Contract
            </button> */}
                    <button
                      className="sidebar-link sidebar-link-danger"
                      onClick={() => { logout(); onClose?.(); }}
                      style={{ width: '100%', textAlign: 'left' }}
                    >
                      <span className="sidebar-link-icon">
                        <HiOutlineLogout size={20} />
                      </span>
                      Logout
                    </button>
          </nav>
        </div>

        <button
          className="btn btn-primary sidebar-upload-btn"
          onClick={() => { setUploadModalOpen(true); onClose?.(); }}
          id="sidebar-upload-btn"
        >
          <HiOutlineUpload size={18} />
          New Analysis
        </button>
      </aside>
    </>
  );
}
