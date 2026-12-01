import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { ToastProvider } from './context/ToastContext';
import BookingSummaryPage from './pages/BookingSummaryPage';
import BookTicketPage from './pages/BookTicketPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import MoviesPage from './pages/MoviesPage';
import MyBookingsPage from './pages/MyBookingsPage';
import ReceiptPage from './pages/ReceiptPage';
import RegisterPage from './pages/RegisterPage';

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <ToastProvider>
          <BrowserRouter basename="/customer">
            <div className="flex min-h-screen flex-col bg-[#101014] text-white">
              <Navbar />
              <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/movies" element={<MoviesPage />} />
                  <Route path="/movies/:id" element={<MovieDetailsPage />} />
                  <Route path="/book/summary" element={<BookingSummaryPage />} />
                  <Route path="/book/:movieId" element={<BookTicketPage />} />
                  <Route
                    path="/receipt/:id"
                    element={
                      <ProtectedRoute>
                        <ReceiptPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/my-bookings"
                    element={
                      <ProtectedRoute>
                        <MyBookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
          </BrowserRouter>
        </ToastProvider>
      </BookingProvider>
    </AuthProvider>
  );
}
