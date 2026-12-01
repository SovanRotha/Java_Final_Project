import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import AdminLayout, { ProtectedRoute } from './components/AdminLayout';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import BookingsPage from './pages/BookingsPage';
import CinemasPage from './pages/CinemasPage';
import CustomersPage from './pages/CustomersPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import MoviesPage from './pages/MoviesPage';
import ShowtimesPage from './pages/ShowtimesPage';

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
              <Route path="showtimes" element={<ShowtimesPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="customers" element={<CustomersPage />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
