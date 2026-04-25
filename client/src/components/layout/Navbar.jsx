import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { getHomeRoute } from '../../utils/helpers';
import { HiSearch, HiBell, HiMenu, HiOutlineCog, HiOutlineLogout } from 'react-icons/hi';
import { BsSun, BsMoon } from 'react-icons/bs';

export default function Navbar({ onMenuToggle }) {
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  if (location.pathname === '/') return null;

  return (
    <nav className="navbar" id="main-navbar">
      <div className="navbar-inner">
        <div className="navbar-left">
          <button className="navbar-mobile-toggle" onClick={onMenuToggle} aria-label="Toggle menu">
            <HiMenu size={20} />
          </button>

          <Link to={getHomeRoute(user?.role)} className="navbar-logo">
            <div className="navbar-logo-icon">LE</div>
            <span className="navbar-logo-text">LegalEase</span>
          </Link>

          <div className="navbar-search">
            <HiSearch className="navbar-search-icon" />
            <input type="text" placeholder="Search contracts..." />
            <span className="navbar-search-shortcut">Ctrl K</span>
          </div>
        </div>

        <div className="navbar-right">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Toggle theme" id="theme-toggle-btn">
            {theme === 'dark' ? <BsSun /> : <BsMoon />}
          </button>

          <button className="navbar-icon-btn" aria-label="Notifications" id="notifications-btn">
            <HiBell size={18} />
            <span className="navbar-notification-dot" />
          </button>

          <span className="navbar-divider" />

          {isAuthenticated && (
            <div className="navbar-user-menu" ref={menuRef}>
              <button
                type="button"
                className="navbar-user"
                onClick={() => setMenuOpen((value) => !value)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                id="user-menu"
              >
                <div className="navbar-user-info">
                  <div className="navbar-user-name">{user.name}</div>
                  <div className="navbar-user-email">{user.email}</div>
                </div>
                <div className="avatar">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    user.initials
                  )}
                </div>
              </button>

              {menuOpen && (
                <div className="navbar-user-dropdown" role="menu" aria-label="User actions">
                  <button type="button" className="navbar-user-dropdown-item" onClick={() => navigate('/settings')}>
                    <HiOutlineCog size={16} />
                    Settings
                  </button>
                  <button type="button" className="navbar-user-dropdown-item danger" onClick={logout}>
                    <HiOutlineLogout size={16} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
