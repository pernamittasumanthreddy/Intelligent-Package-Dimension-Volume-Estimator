import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import { ThemeProvider } from './hooks/useTheme';
import { UnitProvider } from './hooks/useUnit';
import { LanguageProvider } from './i18n/LanguageContext';
import { ProtectedRoute } from './components/ProtectedRoute';

const LandingPage = lazy(() => import('./pages/LandingPage').then((m) => ({ default: m.LandingPage })));
const SignInPage = lazy(() => import('./pages/SignInPage').then((m) => ({ default: m.SignInPage })));
const SignUpPage = lazy(() => import('./pages/SignUpPage').then((m) => ({ default: m.SignUpPage })));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage').then((m) => ({ default: m.ForgotPasswordPage })));
const MeasurementResultPage = lazy(() => import('./pages/MeasurementResultPage').then((m) => ({ default: m.MeasurementResultPage })));

const CustomerOverviewPage = lazy(() => import('./dashboards/customer/CustomerOverviewPage').then((m) => ({ default: m.CustomerOverviewPage })));
const CustomerAnalyticsPage = lazy(() => import('./dashboards/customer/CustomerAnalyticsPage').then((m) => ({ default: m.CustomerAnalyticsPage })));
const NewMeasurementPage = lazy(() => import('./dashboards/customer/NewMeasurementPage').then((m) => ({ default: m.NewMeasurementPage })));
const BatchUploadPage = lazy(() => import('./dashboards/customer/BatchUploadPage').then((m) => ({ default: m.BatchUploadPage })));
const MyMeasurementsPage = lazy(() => import('./dashboards/customer/MyMeasurementsPage').then((m) => ({ default: m.MyMeasurementsPage })));
const SavedPackagesPage = lazy(() => import('./dashboards/customer/SavedPackagesPage').then((m) => ({ default: m.SavedPackagesPage })));
const ImageGalleryPage = lazy(() => import('./dashboards/customer/ImageGalleryPage').then((m) => ({ default: m.ImageGalleryPage })));
const CompareMeasurementsPage = lazy(() => import('./dashboards/customer/CompareMeasurementsPage').then((m) => ({ default: m.CompareMeasurementsPage })));
const NotificationsPage = lazy(() => import('./dashboards/customer/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const MeasurementHistoryPage = lazy(() => import('./dashboards/customer/MeasurementHistoryPage').then((m) => ({ default: m.MeasurementHistoryPage })));
const ShippingCategoriesPage = lazy(() => import('./dashboards/customer/ShippingCategoriesPage').then((m) => ({ default: m.ShippingCategoriesPage })));
const CarrierComparisonPage = lazy(() => import('./dashboards/customer/CarrierComparisonPage').then((m) => ({ default: m.CarrierComparisonPage })));
const UnitConverterPage = lazy(() => import('./dashboards/customer/UnitConverterPage').then((m) => ({ default: m.UnitConverterPage })));
const LabelGeneratorPage = lazy(() => import('./dashboards/customer/LabelGeneratorPage').then((m) => ({ default: m.LabelGeneratorPage })));
const TranslatorPage = lazy(() => import('./dashboards/customer/TranslatorPage').then((m) => ({ default: m.TranslatorPage })));
const ProfilePage = lazy(() => import('./dashboards/customer/ProfilePage').then((m) => ({ default: m.ProfilePage })));
const SettingsPage = lazy(() => import('./dashboards/customer/SettingsPage').then((m) => ({ default: m.SettingsPage })));

const AdminOverviewPage = lazy(() => import('./dashboards/admin/AdminOverviewPage').then((m) => ({ default: m.AdminOverviewPage })));
const AdminUsersPage = lazy(() => import('./dashboards/admin/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })));
const AdminMeasurementsPage = lazy(() => import('./dashboards/admin/AdminMeasurementsPage').then((m) => ({ default: m.AdminMeasurementsPage })));
const AdminModelsPage = lazy(() => import('./dashboards/admin/AdminModelsPage').then((m) => ({ default: m.AdminModelsPage })));
const AdminShippingRulesPage = lazy(() => import('./dashboards/admin/AdminShippingRulesPage').then((m) => ({ default: m.AdminShippingRulesPage })));
const AdminAuditLogsPage = lazy(() => import('./dashboards/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage })));
const AdminSettingsPage = lazy(() => import('./dashboards/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage })));
const AdminAnalyticsPage = lazy(() => import('./dashboards/admin/AdminAnalyticsPage').then((m) => ({ default: m.AdminAnalyticsPage })));

const RouteFallback: React.FC = () => (
  <div className="min-h-screen bg-ivory flex items-center justify-center">
    <div className="flex flex-col items-center gap-3">
      <div className="h-9 w-9 rounded-full border-2 border-charcoal/20 border-t-industrial animate-spin" />
      <p className="num-mono text-xs uppercase tracking-[0.18em] text-mutedgrey-dark">
        Loading Module...
      </p>
    </div>
  </div>
);

export function App() {
  return (
    <ThemeProvider>
    <LanguageProvider>
      <UnitProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Suspense fallback={<RouteFallback />}>
              <Routes>
              {/* Public Marketing & Auth */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/signin" element={<SignInPage />} />
              <Route path="/signup" element={<SignUpPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              {/* Customer Dashboard */}
              <Route path="/dashboard" element={<ProtectedRoute><CustomerOverviewPage /></ProtectedRoute>} />
              <Route path="/dashboard/analytics" element={<ProtectedRoute><CustomerAnalyticsPage /></ProtectedRoute>} />
              <Route path="/dashboard/new" element={<ProtectedRoute><NewMeasurementPage /></ProtectedRoute>} />
              <Route path="/dashboard/batch" element={<ProtectedRoute><BatchUploadPage /></ProtectedRoute>} />
              <Route path="/dashboard/measurements" element={<ProtectedRoute><MyMeasurementsPage /></ProtectedRoute>} />
              <Route path="/dashboard/saved" element={<ProtectedRoute><SavedPackagesPage /></ProtectedRoute>} />
              <Route path="/dashboard/gallery" element={<ProtectedRoute><ImageGalleryPage /></ProtectedRoute>} />
              <Route path="/dashboard/compare" element={<ProtectedRoute><CompareMeasurementsPage /></ProtectedRoute>} />
              <Route path="/dashboard/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
              <Route path="/dashboard/history" element={<ProtectedRoute><MeasurementHistoryPage /></ProtectedRoute>} />
              <Route path="/dashboard/categories" element={<ProtectedRoute><ShippingCategoriesPage /></ProtectedRoute>} />
              <Route path="/dashboard/carriers" element={<ProtectedRoute><CarrierComparisonPage /></ProtectedRoute>} />
              <Route path="/dashboard/converter" element={<ProtectedRoute><UnitConverterPage /></ProtectedRoute>} />
              <Route path="/dashboard/labels" element={<ProtectedRoute><LabelGeneratorPage /></ProtectedRoute>} />
              <Route path="/dashboard/translator" element={<ProtectedRoute><TranslatorPage /></ProtectedRoute>} />
              <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
              <Route path="/dashboard/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

              {/* Measurement Result Detail */}
              <Route path="/measurements/:id" element={<ProtectedRoute><MeasurementResultPage /></ProtectedRoute>} />

              {/* Admin Dashboard */}
              <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminOverviewPage /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsersPage /></ProtectedRoute>} />
              <Route path="/admin/measurements" element={<ProtectedRoute requireAdmin><AdminMeasurementsPage /></ProtectedRoute>} />
              <Route path="/admin/rules" element={<ProtectedRoute requireAdmin><AdminShippingRulesPage /></ProtectedRoute>} />
              <Route path="/admin/models" element={<ProtectedRoute requireAdmin><AdminModelsPage /></ProtectedRoute>} />
              <Route path="/admin/analytics" element={<ProtectedRoute requireAdmin><AdminAnalyticsPage /></ProtectedRoute>} />
              <Route path="/admin/audit-logs" element={<ProtectedRoute requireAdmin><AdminAuditLogsPage /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute requireAdmin><AdminSettingsPage /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
      </UnitProvider>
    </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
