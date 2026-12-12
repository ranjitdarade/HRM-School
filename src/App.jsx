import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/admin/ProtectedRoute';
import { PublicLandingPage } from './pages/PublicLandingPage';
import { AdminLogin } from './pages/admin/AdminLogin';
import { AdminLayout } from './pages/admin/AdminLayout';
import { DashboardOverview } from './pages/admin/DashboardOverview';
import { PageContentPage } from './pages/admin/PageContentPage';
import { SectionManagerPage } from './pages/admin/SectionManagerPage';
import { TrainersManagerPage } from './pages/admin/TrainersManagerPage';
import { CommunityManagerPage } from './pages/admin/CommunityManagerPage';
import { TestimonialsManagerPage } from './pages/admin/TestimonialsManagerPage';
import { ScheduleManagerPage } from './pages/admin/ScheduleManagerPage';
import { FaqManagerPage } from './pages/admin/FaqManagerPage';
import { MediaLibraryPage } from './pages/admin/MediaLibraryPage';
import { SeoSettingsPage } from './pages/admin/SeoSettingsPage';
import { WebsiteSettingsPage } from './pages/admin/WebsiteSettingsPage';
import { LeadsManagerPage } from './pages/admin/LeadsManagerPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<PublicLandingPage mode="public" />} />

          <Route
            path="/preview"
            element={
              <ProtectedRoute>
                <PublicLandingPage mode="preview" />
              </ProtectedRoute>
            }
          />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardOverview />} />
            <Route path="leads" element={<LeadsManagerPage />} />
            <Route path="page-content" element={<PageContentPage />} />
            <Route path="sections" element={<SectionManagerPage />} />
            <Route path="trainers" element={<TrainersManagerPage />} />
            <Route path="community" element={<CommunityManagerPage />} />
            <Route path="testimonials" element={<TestimonialsManagerPage />} />
            <Route path="schedule" element={<ScheduleManagerPage />} />
            <Route path="faqs" element={<FaqManagerPage />} />
            <Route path="media" element={<MediaLibraryPage />} />
            <Route path="seo" element={<SeoSettingsPage />} />
            <Route path="settings" element={<WebsiteSettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
