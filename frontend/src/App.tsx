import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { SurveyPage } from './pages/SurveyPage';
import { AiGatewayPage } from './pages/admin/AiGatewayPage';
import { AuditHitlPage } from './pages/admin/AuditHitlPage';
import { FormsManagerPage } from './pages/admin/FormsManagerPage';
import { HygienePage } from './pages/admin/HygienePage';
import { MarketInsightPage } from './pages/admin/MarketInsightPage';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: ReactNode;
  allowedRoles?: string[];
}) {
  const { user, isLoading } = useAuth();
  if (isLoading) {
    return <div style={{ padding: 32 }}>Memuat sesi...</div>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Routes>
        <Route path="/s/:campaignSlug" element={<SurveyPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/forms"
          element={
            <ProtectedRoute allowedRoles={['researcher_admin']}>
              <FormsManagerPage />
            </ProtectedRoute>
          }
        />
          <Route
            path="/admin/hygiene"
            element={
              <ProtectedRoute allowedRoles={['researcher_admin']}>
                <HygienePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/gateways"
            element={
              <ProtectedRoute allowedRoles={['researcher_admin']}>
                <AiGatewayPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/audit"
            element={
              <ProtectedRoute allowedRoles={['researcher_admin', 'hitl_auditor']}>
                <AuditHitlPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/insights"
            element={
              <ProtectedRoute
                allowedRoles={[
                  'researcher_admin',
                  'hitl_auditor',
                  'strategic_evaluator',
                  'executive_approver',
                ]}
              >
                <MarketInsightPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  );
}
