import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ContractProvider } from './context/ContractContext';
import Navbar from './components/layout/Navbar';
import Sidebar from './components/layout/Sidebar';
import UploadModal from './components/upload/UploadModal';
import FeedbackWidget from './components/common/FeedbackWidget';

import Landing from './pages/Landing';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import ContractAnalysis from './pages/ContractAnalysis';
import ChatInterface from './pages/ChatInterface';
import ContractComparison from './pages/ContractComparison';
import ContractEditor from './pages/ContractEditor';
import LegalAdvisors from './pages/LegalAdvisors';
import KnowledgeGraph from './pages/KnowledgeGraph';
import RiskSimulation from './pages/RiskSimulation';
import SettingsPage from './pages/Settings';
import NotFound from './pages/NotFound';
import LegalAdvisorDashboard from './pages/LegalAdvisorDashboard';
import { getHomeRoute } from './utils/helpers';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) return null;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  return children;
}

function DashboardRoute() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) return null;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;

  return user?.role === 'lawyer' ? <Navigate to="/advisor-dashboard" replace /> : <Dashboard />;
}

function AdvisorDashboardRoute() {
  const { isAuthenticated, isBootstrapping, user } = useAuth();

  if (isBootstrapping) return null;
  if (!isAuthenticated) return <Navigate to="/auth" replace />;
  if (user?.role !== 'lawyer') return <Navigate to="/dashboard" replace />;

  return <LegalAdvisorDashboard />;
}

function AppContent() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated, isBootstrapping } = useAuth();

  return (
    <div className="app">
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <UploadModal />

      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route
          path="/dashboard"
          element={<DashboardRoute />}
        />
        <Route
          path="/advisor-dashboard"
          element={<AdvisorDashboardRoute />}
        />
        <Route
          path="/analysis/:id"
          element={(
            <ProtectedRoute>
              <ContractAnalysis />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/chat/:contractId"
          element={(
            <ProtectedRoute>
              <ChatInterface />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/compare"
          element={(
            <ProtectedRoute>
              <ContractComparison />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/editor"
          element={(
            <ProtectedRoute>
              <ContractEditor />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/advisors"
          element={(
            <ProtectedRoute>
              <LegalAdvisors />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/knowledge-graph"
          element={(
            <ProtectedRoute>
              <KnowledgeGraph />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/simulation"
          element={(
            <ProtectedRoute>
              <RiskSimulation />
            </ProtectedRoute>
          )}
        />
        <Route
          path="/settings"
          element={(
            <ProtectedRoute>
              <SettingsPage />
            </ProtectedRoute>
          )}
        />
        <Route path="*" element={<NotFound />} />
      </Routes>

      {isAuthenticated && !isBootstrapping && <FeedbackWidget />}

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--bg-secondary)',
            color: 'var(--text-primary)',
            border: '1px solid var(--border-primary)',
            borderRadius: 'var(--radius-lg)',
            fontSize: '14px',
            boxShadow: 'var(--shadow-lg)',
          },
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ContractProvider>
          <Router>
            <AppContent />
          </Router>
        </ContractProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
