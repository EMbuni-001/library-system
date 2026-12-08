
import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { ReadingListProvider } from './context/ReadingListContext';

import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BackToTop from './components/BackToTop';
import ProtectedRoute from './components/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import HomePage from './pages/HomePage';
import BookDetail from './pages/BookDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ReadingListPage from './pages/ReadingListPage';
import SpaceBookingPage from './pages/SpaceBookingPage';
import MyActivityPage from './pages/MyActivityPage';
import SettingsPage from './pages/SettingsPage';

import AdminBooks from './pages/admin/AdminBooks';
import AdminBorrowRequests from './pages/admin/AdminBorrowRequests';
import AdminBookings from './pages/admin/AdminBookings';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ReadingListProvider>
            <div className="min-h-screen flex flex-col">
              <Navbar />

              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/catalog" element={<HomePage />} />
                  <Route path="/books/:id" element={<BookDetail />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="/reading-list" element={<ReadingListPage />} />
                  <Route path="/spaces" element={<SpaceBookingPage />} />

                  <Route
                    path="/my-activity"
                    element={
                      <ProtectedRoute>
                        <MyActivityPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  <Route
                    path="/admin/books"
                    element={
                      <ProtectedRoute requiredRole="LIBRARIAN">
                        <AdminBooks />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/borrow-requests"
                    element={
                      <ProtectedRoute requiredRole="LIBRARIAN">
                        <AdminBorrowRequests />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin/bookings"
                    element={
                      <ProtectedRoute requiredRole="LIBRARIAN">
                        <AdminBookings />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>

              <BackToTop />
              <Footer />
            </div>
          </ReadingListProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}