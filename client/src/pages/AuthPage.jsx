import { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { HiOutlineMail, HiOutlineLockClosed, HiOutlineUser } from 'react-icons/hi';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../lib/api';
import { getHomeRoute } from '../utils/helpers';
import { ensureGoogleIdentityScript } from '../utils/googleAuth';
import '../styles/features.css';

const ROLES = [
  { id: 'individual', icon: '👤', title: 'Individual', desc: 'Personal contracts' },
  { id: 'business', icon: '🏢', title: 'Business Owner', desc: 'Company agreements' },
  { id: 'lawyer', icon: '⚖️', title: 'Legal Advisor', desc: 'Professional review' },
];

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [role, setRole] = useState('individual');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleUnavailable, setGoogleUnavailable] = useState(false);
  const googleButtonRef = useRef(null);
  const { login, register, loginWithGoogle, isAuthenticated, loading, user } = useAuth();
  const navigate = useNavigate();
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const modeRef = useRef(mode);
  const roleRef = useRef(role);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(getHomeRoute(user?.role), { replace: true });
    }
  }, [isAuthenticated, navigate, user?.role]);

  useEffect(() => {
    const normalizedClientId = googleClientId?.trim();
    if (!normalizedClientId || !googleButtonRef.current) return undefined;

    let isMounted = true;
    let unavailableTimer = null;
    setGoogleUnavailable(false);

    ensureGoogleIdentityScript()
      .then((google) => {
        if (!isMounted || !googleButtonRef.current || !google?.accounts?.id) {
          throw new Error('Google Identity Services is unavailable.');
        }

        googleButtonRef.current.innerHTML = '';
        google.accounts.id.initialize({
          client_id: normalizedClientId,
          callback: async ({ credential }) => {
            try {
              setGoogleLoading(true);
              const signedInUser = await loginWithGoogle({
                credential,
                role: modeRef.current === 'signup' ? roleRef.current : undefined,
              });
              toast.success('Signed in with Google.');
              navigate(getHomeRoute(signedInUser?.role), { replace: true });
            } catch (error) {
              toast.error(getApiErrorMessage(error, 'Unable to continue with Google right now.'));
            } finally {
              if (isMounted) {
                setGoogleLoading(false);
              }
            }
          },
        });

        const hostWidth = Math.floor(googleButtonRef.current.clientWidth || 0);
        google.accounts.id.renderButton(googleButtonRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: Math.max(260, Math.min(hostWidth || 360, 430)),
        });

        // If Google rejected the origin, no button is rendered. Show a clear hint.
        unavailableTimer = setTimeout(() => {
          if (!isMounted || !googleButtonRef.current) return;
          if (!googleButtonRef.current.firstChild) {
            setGoogleUnavailable(true);
          }
        }, 700);
      })
      .catch(() => {
        if (isMounted) {
          setGoogleUnavailable(true);
        }
        toast.error('Google sign-in could not be loaded. Please try email/password for now.');
      });

    return () => {
      isMounted = false;
      if (unavailableTimer) {
        clearTimeout(unavailableTimer);
      }
    };
  }, [googleClientId, loginWithGoogle, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (mode === 'login') {
        const signedInUser = await login({
          email: formData.email,
          password: formData.password,
        });
        toast.success('Welcome back.');
        navigate(getHomeRoute(signedInUser?.role), { replace: true });
      } else {
        const signupEmail = formData.email;
        await register({
          name: formData.name,
          email: signupEmail,
          password: formData.password,
          role,
        });
        setMode('login');
        setFormData({ name: '', email: signupEmail, password: '' });
        toast.success('Account created. Please sign in to continue.');
      }
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Unable to complete authentication.'));
    }
  };

  const isBusy = loading || googleLoading;

  return (
    <div className="auth-page" id="auth-page">
      <div className="auth-bg">
        <div className="auth-bg-gradient-1" />
        <div className="auth-bg-gradient-2" />
      </div>

      <motion.div
        className="auth-container"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <Link to="/" className="auth-logo">
          <div className="auth-logo-icon">LE</div>
          <span className="auth-logo-text">LegalEase</span>
        </Link>

        <div className="auth-card card-glass">
          <div className="auth-header">
            <h1>{mode === 'login' ? 'Welcome Back' : 'Create Account'}</h1>
            <p>
              {mode === 'login'
                ? 'Sign in to continue analyzing contracts'
                : 'Start analyzing contracts in minutes'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
              type="button"
            >
              Sign In
            </button>
            <button
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => setMode('signup')}
              type="button"
            >
              Sign Up
            </button>
          </div>

          <div className="auth-social-block">
            <div className="google-signin-shell" id="google-login-btn">
              {googleClientId ? (
                <div ref={googleButtonRef} className="google-signin-host" aria-busy={isBusy} />
              ) : (
                <button className="google-btn" type="button" disabled>
                  Google sign-in needs VITE_GOOGLE_CLIENT_ID
                </button>
              )}
            </div>

            {googleClientId && googleUnavailable && (
              <p className="auth-google-warning" id="google-origin-warning">
                Google returned 403 because this origin is not allowed for the configured client ID. Current origin: <strong>{currentOrigin}</strong>. In Google Cloud Console, add this exact value to Authorized JavaScript origins (and if needed also add both localhost and 127.0.0.1 variants for your dev port).
              </p>
            )}
          </div>

          <div className="auth-divider">
            <span>or continue with email</span>
          </div>

          {mode === 'signup' && (
            <div className="role-selector">
              <label className="role-selector-label">I am a...</label>
              <div className="role-grid">
                {ROLES.map((roleOption) => (
                  <div
                    key={roleOption.id}
                    className={`role-card ${role === roleOption.id ? 'selected' : ''}`}
                    onClick={() => setRole(roleOption.id)}
                    id={`role-${roleOption.id}`}
                  >
                    <div className="role-card-icon">{roleOption.icon}</div>
                    <div className="role-card-title">{roleOption.title}</div>
                    <div className="role-card-desc">{roleOption.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <div className="input-group">
                <label className="input-label">Full Name</label>
                <div className="input-with-icon">
                  <HiOutlineUser className="input-icon" />
                  <input
                    className="input"
                    type="text"
                    placeholder="Tanishk Wasnik"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    id="auth-name"
                  />
                </div>
              </div>
            )}

            <div className="input-group">
              <label className="input-label">Email Address</label>
              <div className="input-with-icon">
                <HiOutlineMail className="input-icon" />
                <input
                  className="input"
                  type="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  id="auth-email"
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div className="input-with-icon">
                <HiOutlineLockClosed className="input-icon" />
                <input
                  className="input"
                  type="password"
                  placeholder="At least 8 characters"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  minLength={8}
                  id="auth-password"
                />
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg"
              type="submit"
              disabled={isBusy}
              style={{ width: '100%' }}
              id="auth-submit-btn"
            >
              {loading ? (
                <>
                  <span className="btn-spinner" />
                  {mode === 'login' ? 'Signing in...' : 'Creating account...'}
                </>
              ) : (
                mode === 'login' ? 'Sign In' : 'Create Account'
              )}
            </button>
          </form>

          <div className="auth-footer">
            {mode === 'login' ? (
              <p>
                Don&apos;t have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setMode('signup');
                  }}
                >
                  Sign up
                </a>
              </p>
            ) : (
              <p>
                Already have an account?{' '}
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setMode('login');
                  }}
                >
                  Sign in
                </a>
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
