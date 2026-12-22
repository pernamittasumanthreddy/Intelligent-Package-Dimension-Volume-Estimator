import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { SignInPage } from './pages/SignInPage';
import { SignUpPage } from './pages/SignUpPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { MeasurementResultPage } from './pages/MeasurementResultPage';

import { CustomerOverviewPage } from './dashboards/customer/CustomerOverviewPage';
import { NewMeasurementPage } from './dashboards/customer/NewMeasurementPage';
import { MyMeasurementsPage } from './dashboards/customer/MyMeasurementsPage';
import { MeasurementHistoryPage } from './dashboards/customer/MeasurementHistoryPage';
import { ShippingCategoriesPage } from './dashboards/customer/ShippingCategoriesPage';
import { ProfilePage } from './dashboards/customer/ProfilePage';
import { SettingsPage } from './dashboards/customer/SettingsPage';

import { AdminOverviewPage } from './dashboards/admin/AdminOverviewPage';
import { AdminUsersPage } from './dashboards/admin/AdminUsersPage';
import { AdminMeasurementsPage } from './dashboards/admin/AdminMeasurementsPage';
import { AdminModelsPage } from './dashboards/admin/AdminModelsPage';
import { AdminAnalyticsPage } from './dashboards/admin/AdminAnalyticsPage';

export function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Marketing & Auth */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/signin" element={<SignInPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />

            {/* Customer Dashboard */}
            <Route path="/dashboard" element={<ProtectedRoute><CustomerOverviewPage /></ProtectedRoute>} />
            <Route path="/dashboard/new" element={<ProtectedRoute><NewMeasurementPage /></ProtectedRoute>} />
            <Route path="/dashboard/measurements" element={<ProtectedRoute><MyMeasurementsPage /></ProtectedRoute>} />
            <Route path="/dashboard/history" element={<ProtectedRoute><MeasurementHistoryPage /></ProtectedRoute>} />
            <Route path="/dashboard/categories" element={<ProtectedRoute><ShippingCategoriesPage /></ProtectedRoute>} />
            <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
            <Route path="/dashboard/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

            {/* Measurement Result Detail */}
            <Route path="/measurements/:id" element={<ProtectedRoute><MeasurementResultPage /></ProtectedRoute>} />

            {/* Admin Dashboard */}
            <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminOverviewPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsersPage /></ProtectedRoute>} />
            <Route path="/admin/measurements" element={<ProtectedRoute requireAdmin><AdminMeasurementsPage /></ProtectedRoute>} />
            <Route path="/admin/models" element={<ProtectedRoute requireAdmin><AdminModelsPage /></ProtectedRoute>} />
            <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin><AdminAnalyticsPage /></ProtectedRoute>} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;
