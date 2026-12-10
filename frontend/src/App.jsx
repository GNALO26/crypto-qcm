import { useEffect } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Chapter from './pages/Chapter';
import Quiz from './pages/Quiz';
import Result from './pages/Result';
import History from './pages/History';
import SecurityLog from './pages/SecurityLog';
import NotFound from './pages/NotFound';

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const timer = window.setTimeout(() => {
        const element = document.getElementById(hash.slice(1));
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 80);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    return undefined;
  }, [pathname, hash]);

  return null;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <>
      <ScrollManager />
      <Routes>
        <Route
          path="/connexion"
          element={user ? <Navigate to="/tableau-de-bord" replace /> : <Login />}
        />
        <Route
          path="/inscription"
          element={user ? <Navigate to="/tableau-de-bord" replace /> : <Register />}
        />

        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route
            path="/tableau-de-bord"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chapitres/:slug"
            element={
              <ProtectedRoute>
                <Chapter />
              </ProtectedRoute>
            }
          />
          <Route
            path="/epreuves/:id"
            element={
              <ProtectedRoute>
                <Quiz />
              </ProtectedRoute>
            }
          />
          <Route
            path="/resultats/:id"
            element={
              <ProtectedRoute>
                <Result />
              </ProtectedRoute>
            }
          />
          <Route
            path="/mes-notes"
            element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            }
          />
          <Route path="/journal" element={<SecurityLog />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
