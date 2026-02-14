import { Routes, Route, Navigate } from 'react-router-dom';
import { Layout, ProtectedRoute } from './components/layout';
import { AuthPage, HomePage, PortfolioPage, ProfilePage } from './pages';
import { useAuth } from './context';

function App() {
  const { isAuthenticated, login } = useAuth();

  return (
    <Routes>
      <Route
        path="/auth"
        element={
          isAuthenticated ? <Navigate to="/home" replace /> : <AuthPage onLogin={login} />
        }
      />
      <Route
        path="/home"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Layout>
              <HomePage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/portfolio"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Layout>
              <PortfolioPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <Layout>
              <ProfilePage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
  );
}

export default App;
