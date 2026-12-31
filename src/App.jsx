import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { captureReferralFromSearch } from "./utils/referral";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";
import Loader from "./components/common/Loader";

// Eagerly keep homepage crisp; lazily code-split secondary & heavy PDF/admin routes
import HomePage from "./pages/HomePage";
import ScrollToTop from "./components/ScrollToTop";

const CourseDetailPage = lazy(() => import("./pages/CourseDetailPage"));
const PaymentPage = lazy(() => import("./pages/PaymentPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const MyCoursesPage = lazy(() => import("./pages/MyCoursesPage"));
const PdfReaderPage = lazy(() => import("./pages/PdfReaderPage"));
const AdminDashboardPage = lazy(() => import("./pages/AdminDashboardPage"));
const AdminManageCoursesPage = lazy(
  () => import("./pages/AdminManageCoursesPage"),
);
const AdminUploadCoursePage = lazy(
  () => import("./pages/AdminUploadCoursePage"),
);
const PrivacyPolicyPage = lazy(() => import("./pages/PrivacyPolicyPage"));
const TermsPage = lazy(() => import("./pages/TermsPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));

const AppShell = () => {
  const location = useLocation();
  const isReaderRoute = location.pathname.startsWith("/reader/");

  useEffect(() => {
    captureReferralFromSearch(location.search);
  }, [location.search]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFD] text-[#050C6C]">
      {!isReaderRoute && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<Loader fullScreen label="Loading page..." />}>
          <ScrollToTop />
          <Routes>
            {/* Public Storefront */}
            <Route path="/" element={<HomePage />} />
            <Route path="/course/:slug" element={<CourseDetailPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
            <Route path="/privacy" element={<PrivacyPolicyPage />} />
            <Route path="/terms-and-conditions" element={<TermsPage />} />
            <Route path="/terms" element={<TermsPage />} />

            {/* Authenticated Student Routes */}
            <Route
              path="/payment/:orderId"
              element={
                <ProtectedRoute>
                  <PaymentPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-courses"
              element={
                <ProtectedRoute>
                  <MyCoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MyCoursesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reader/:pdfId"
              element={
                <ProtectedRoute>
                  <PdfReaderPage />
                </ProtectedRoute>
              }
            />

            {/* Role-Protected Admin Panel */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboardPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/courses"
              element={
                <AdminRoute>
                  <AdminManageCoursesPage />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/upload"
              element={
                <AdminRoute>
                  <AdminUploadCoursePage />
                </AdminRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!isReaderRoute && <Footer />}
    </div>
  );
};

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
