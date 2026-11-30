import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout, { ProtectedRoute } from './components/AdminLayout';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import BookingsPage from './pages/BookingsPage';
import CinemasPage from './pages/CinemasPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
import HallsPage from './pages/HallsPage';
import LoginPage from './pages/LoginPage';
import LogsPage from './pages/LogsPage';
import MoviesPage from './pages/MoviesPage';
import PaymentsPage from './pages/PaymentsPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import SeatsPage from './pages/SeatsPage';
import ShowtimesPage from './pages/ShowtimesPage';
import SnacksPage from './pages/SnacksPage';

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter basename="/admin">
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardPage />} />
              <Route path="movies" element={<MoviesPage />} />
              <Route path="cinemas" element={<CinemasPage />} />
              <Route path="halls" element={<HallsPage />} />
              <Route path="seats" element={<SeatsPage />} />
              <Route path="showtimes" element={<ShowtimesPage />} />
              <Route path="snacks" element={<SnacksPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="reports" element={<ReportsPage />} />
              <Route path="logs" element={<LogsPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
