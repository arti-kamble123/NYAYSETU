import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from '../pages/LandingPage';
import SplashScreen from '../pages/auth/SplashScreen';
import LanguageSelectionScreen from '../pages/auth/LanguageSelectionScreen';
import OnboardingScreen from '../pages/auth/OnboardingScreen';
import LoginScreen from '../pages/auth/LoginScreen';
import OtpVerificationScreen from '../pages/auth/OtpVerificationScreen';
import RoleSelectionScreen from '../pages/auth/RoleSelectionScreen';
import DashboardScreen from '../pages/DashboardScreen';
import { useAuth } from '../context/AuthContext';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        style={{
          width: '100vw',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: 'var(--primary-navy)',
        }}
      >
        <div
          className="animate-spin"
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '50%',
            border: '3px solid rgba(212, 175, 55, 0.2)',
            borderTopColor: 'var(--champagne-gold)',
          }}
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/splash" element={<SplashScreen />} />
      <Route path="/language-selection" element={<LanguageSelectionScreen />} />
      <Route path="/onboarding" element={<OnboardingScreen />} />
      <Route path="/login" element={<LoginScreen />} />
      <Route path="/otp-verification" element={<OtpVerificationScreen />} />
      <Route path="/role-selection" element={<RoleSelectionScreen />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="notifications" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="messages" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cases"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="cases-my" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/documents"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="documents" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/calendar"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="calendar" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/consultations"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="consultation" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="payments" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/notice-generator"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="notice-generator" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="profile" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="settings" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/add-case"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="add-case" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ai-assistant"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="ai-assistant" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ecourts-search"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="ecourts-services" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/ecourts-services"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="ecourts-services" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/acts-browser"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="legal-library" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/legal-library"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="legal-library" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/judgments"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="judgments" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/judgments-precedents"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="judgments" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-advocates"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-advocates" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/advocates"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-advocates" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-clients"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-clients" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/clients"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-clients" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-citizens"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-citizens" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/citizens"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-citizens" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin-cms"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-advocates" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <DashboardScreen initialMenu="admin-advocates" />
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
