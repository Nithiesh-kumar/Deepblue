import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Logs } from './pages/Logs';
import { Alerts } from './pages/Alerts';
import { Settings } from './pages/Settings';
import { Login } from './pages/Login';
import { UserGuide } from './pages/UserGuide';
import { Unauthorized } from './pages/Unauthorized';
import { NotFound } from './pages/NotFound';
import { ToastProvider } from './components/Toast';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useSystemData } from './hooks/useSystemData';
import { MOCK_SYSTEM_STATUS } from './constants';
import { ErrorBoundary } from './components/ErrorBoundary';

const AppContent: React.FC = () => {
  const { alerts, systemStatus } = useSystemData();
  const activeAlertsCount = alerts.filter(a => !a.acknowledged).length;
  // Fallback to mock if loading initial data
  const status = systemStatus || MOCK_SYSTEM_STATUS;

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Protected Routes Wrapper */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout systemStatus={status} alertCount={activeAlertsCount}>
                <Routes>
                    <Route index element={<Dashboard />} />
                    
                    <Route path="logs" element={
                        <ProtectedRoute allowedRoles={['admin', 'operator', 'viewer']}>
                            <Logs />
                        </ProtectedRoute>
                    } />
                    
                    <Route path="alerts" element={
                        <ProtectedRoute allowedRoles={['admin', 'operator']}>
                            <Alerts />
                        </ProtectedRoute>
                    } />
                    
                    <Route path="settings" element={
                        <ProtectedRoute allowedRoles={['admin']}>
                            <Settings />
                        </ProtectedRoute>
                    } />

                    <Route path="help" element={
                        <ProtectedRoute allowedRoles={['admin', 'operator', 'viewer']}>
                            <UserGuide />
                        </ProtectedRoute>
                    } />
                    
                    <Route path="unauthorized" element={<Unauthorized />} />
                    <Route path="404" element={<NotFound />} />
                    <Route path="*" element={<Navigate to="/404" replace />} />
                </Routes>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <HashRouter>
          <ErrorBoundary>
            <AppContent />
          </ErrorBoundary>
        </HashRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
