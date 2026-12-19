import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import { AppShell } from '../components/AppShell';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { NotificationsPage } from '../features/notifications/pages/NotificationsPage';
import { PatientDashboard } from '../features/patient/pages/PatientDashboard';
import { PatientPolicies } from '../features/patient/pages/PatientPolicies';
import { PatientSubmitClaim } from '../features/patient/pages/PatientSubmitClaim';
import { PatientClaims } from '../features/patient/pages/PatientClaims';
import { PatientProfile } from '../features/patient/pages/PatientProfile';
import { HospitalDashboard } from '../features/hospital/pages/HospitalDashboard';
import { HospitalPatients } from '../features/hospital/pages/HospitalPatients';
import { HospitalSubmitClaim } from '../features/hospital/pages/HospitalSubmitClaim';
import { HospitalClaims } from '../features/hospital/pages/HospitalClaims';
import { ReviewerDashboard } from '../features/reviewer/pages/ReviewerDashboard';
import { ReviewerQueue } from '../features/reviewer/pages/ReviewerQueue';
import { ReviewerClaimWorkspace } from '../features/reviewer/pages/ReviewerClaimWorkspace';
import { AdminDashboard } from '../features/admin/pages/AdminDashboard';
import { AdminClaims } from '../features/admin/pages/AdminClaims';
import { AdminUsers } from '../features/admin/pages/AdminUsers';
import { AdminPolicies } from '../features/admin/pages/AdminPolicies';
import { AdminAuditLogs } from '../features/admin/pages/AdminAuditLogs';
import { AdminSettings } from '../features/admin/pages/AdminSettings';
const ProtectedRoute = ({ role, children }) => {
  const { user, token, hasRole, defaultHomeRoute } = useAuth();
  if (!token || !user)
    return <Navigate to="/login" replace />;
  if (role && !hasRole(role))
    return <Navigate to={defaultHomeRoute()} replace />;
  return children;
};
const RootRedirect = () => {
  const { user, token, defaultHomeRoute } = useAuth();
  if (!token || !user)
    return <Navigate to="/login" replace />;
  return <Navigate to={defaultHomeRoute()} replace />;
};
export const AppRoutes = () => (<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route path="/" element={<RootRedirect />} />

  <Route element={<ProtectedRoute>
    <AppShell />
  </ProtectedRoute>}>
    {/* Patient Portal */}
    <Route path="/patient/dashboard" element={<ProtectedRoute role="ROLE_PATIENT"><PatientDashboard /></ProtectedRoute>} />
    <Route path="/patient/policies" element={<ProtectedRoute role="ROLE_PATIENT"><PatientPolicies /></ProtectedRoute>} />
    <Route path="/patient/submit-claim" element={<ProtectedRoute role="ROLE_PATIENT"><PatientSubmitClaim /></ProtectedRoute>} />
    <Route path="/patient/claims" element={<ProtectedRoute role="ROLE_PATIENT"><PatientClaims /></ProtectedRoute>} />
    <Route path="/patient/profile" element={<ProtectedRoute role="ROLE_PATIENT"><PatientProfile /></ProtectedRoute>} />
    <Route path="/patient/notifications" element={<ProtectedRoute role="ROLE_PATIENT"><NotificationsPage /></ProtectedRoute>} />

    {/* Hospital Portal */}
    <Route path="/hospital/dashboard" element={<ProtectedRoute role="ROLE_HOSPITAL"><HospitalDashboard /></ProtectedRoute>} />
    <Route path="/hospital/patients" element={<ProtectedRoute role="ROLE_HOSPITAL"><HospitalPatients /></ProtectedRoute>} />
    <Route path="/hospital/submit-claim" element={<ProtectedRoute role="ROLE_HOSPITAL"><HospitalSubmitClaim /></ProtectedRoute>} />
    <Route path="/hospital/claims" element={<ProtectedRoute role="ROLE_HOSPITAL"><HospitalClaims /></ProtectedRoute>} />
    <Route path="/hospital/notifications" element={<ProtectedRoute role="ROLE_HOSPITAL"><NotificationsPage /></ProtectedRoute>} />

    {/* Insurance Reviewer Portal */}
    <Route path="/reviewer/dashboard" element={<ProtectedRoute role="ROLE_REVIEWER"><ReviewerDashboard /></ProtectedRoute>} />
    <Route path="/reviewer/queue" element={<ProtectedRoute role="ROLE_REVIEWER"><ReviewerQueue /></ProtectedRoute>} />
    <Route path="/reviewer/claims/:id" element={<ProtectedRoute role="ROLE_REVIEWER"><ReviewerClaimWorkspace /></ProtectedRoute>} />
    <Route path="/reviewer/notifications" element={<ProtectedRoute role="ROLE_REVIEWER"><NotificationsPage /></ProtectedRoute>} />

    {/* Admin Portal */}
    <Route path="/admin/dashboard" element={<ProtectedRoute role="ROLE_ADMIN"><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/claims" element={<ProtectedRoute role="ROLE_ADMIN"><AdminClaims /></ProtectedRoute>} />
    <Route path="/admin/users" element={<ProtectedRoute role="ROLE_ADMIN"><AdminUsers /></ProtectedRoute>} />
    <Route path="/admin/policies" element={<ProtectedRoute role="ROLE_ADMIN"><AdminPolicies /></ProtectedRoute>} />
    <Route path="/admin/audit-logs" element={<ProtectedRoute role="ROLE_ADMIN"><AdminAuditLogs /></ProtectedRoute>} />
    <Route path="/admin/settings" element={<ProtectedRoute role="ROLE_ADMIN"><AdminSettings /></ProtectedRoute>} />
  </Route>

  <Route path="*" element={<RootRedirect />} />
</Routes>);
export function App() {
  return (<ToastProvider>
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  </ToastProvider>);
}
export default App;
