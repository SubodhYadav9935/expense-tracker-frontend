import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Pages
import LoginPage       from './pages/LoginPage';
import RegisterPage    from './pages/RegisterPage';
import DashboardPage   from './pages/DashboardPage';
import ExpensesPage    from './pages/ExpensesPage';
import ExpenseFormPage from './pages/ExpenseFormPage';
import ProfilePage     from './pages/ProfilePage';

/**
 * App.jsx — Root router configuration
 *
 * Route tree:
 *   /               → redirect to /dashboard
 *   /login          → LoginPage       (public)
 *   /register       → RegisterPage    (public)
 *   /dashboard      → DashboardPage   (protected)
 *   /expenses       → ExpensesPage    (protected)
 *   /expenses/new   → ExpenseFormPage (protected, create mode)
 *   /expenses/:id/edit → ExpenseFormPage (protected, edit mode)
 *   /profile        → ProfilePage     (protected)
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Global toast notifications */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#10b981', secondary: '#1e293b' } },
            error:   { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } },
          }}
        />

        <Routes>
          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* Public routes */}
          <Route path="/login"    element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected routes */}
          <Route
            path="/dashboard"
            element={<ProtectedRoute><DashboardPage /></ProtectedRoute>}
          />
          <Route
            path="/expenses"
            element={<ProtectedRoute><ExpensesPage /></ProtectedRoute>}
          />
          <Route
            path="/expenses/new"
            element={<ProtectedRoute><ExpenseFormPage /></ProtectedRoute>}
          />
          <Route
            path="/expenses/:id/edit"
            element={<ProtectedRoute><ExpenseFormPage /></ProtectedRoute>}
          />
          <Route
            path="/profile"
            element={<ProtectedRoute><ProfilePage /></ProtectedRoute>}
          />

          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
