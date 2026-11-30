import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Footer from './components/Footer';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import { ToastProvider } from './context/ToastContext';
import BookingConfirmationPage from './pages/BookingConfirmationPage';
import BookingDetailsPage from './pages/BookingDetailsPage';
import CheckoutPage from './pages/CheckoutPage';
import CinemaSelectPage from './pages/CinemaSelectPage';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import MovieDetailsPage from './pages/MovieDetailsPage';
import MoviesPage from './pages/MoviesPage';
import MyBookingsPage from './pages/MyBookingsPage';
import NowShowingPage from './pages/NowShowingPage';
import PaymentPage from './pages/PaymentPage';
import ProfilePage from './pages/ProfilePage';
import RegisterPage from './pages/RegisterPage';
import SeatSelectPage from './pages/SeatSelectPage';
import ShowtimeSelectPage from './pages/ShowtimeSelectPage';
import SnackSelectPage from './pages/SnackSelectPage';
import UpcomingPage from './pages/UpcomingPage';

export default function App() {
  return (
    <AuthProvider>
      <BookingProvider>
        <ToastProvider>
          <BrowserRouter basename="/customer">
            <div className="flex min-h-screen flex-col bg-[#101014] text-white">
              <Navbar />
              <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/movies" element={<MoviesPage />} />
                  <Route path="/movies/now-showing" element={<NowShowingPage />} />
                  <Route path="/movies/upcoming" element={<UpcomingPage />} />
                  <Route path="/movies/:id" element={<MovieDetailsPage />} />
                  <Route path="/book/cinemas" element={<CinemaSelectPage />} />
                  <Route path="/book/showtimes" element={<ShowtimeSelectPage />} />
                  <Route path="/book/seats" element={<SeatSelectPage />} />
                  <Route path="/book/snacks" element={<SnackSelectPage />} />
                  <Route path="/book/checkout" element={<CheckoutPage />} />
                  <Route path="/book/payment" element={<PaymentPage />} />
                  <Route
                    path="/book/confirmation/:id"
                    element={
                      <ProtectedRoute>
                        <BookingConfirmationPage />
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
                  <Route
                    path="/my-bookings/:id"
                    element={
                      <ProtectedRoute>
                        <BookingDetailsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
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
