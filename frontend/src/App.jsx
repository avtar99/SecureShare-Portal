import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import ClientPortal from './pages/ClientPortal';
import Pricing from './pages/Pricing';

// Protected Route Wrapper
const ProtectedRoute = ({ children, roleRequired }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="container text-center mt-8">Loading...</div>;
    if (!user) return <Navigate to="/login" />;

    if (roleRequired && user.role !== roleRequired) {
        // Redirect based on their role if they try to access the wrong page
        return <Navigate to={user.role === 'professional' ? '/dashboard' : '/client-portal'} />;
    }

    return children;
};

// Redirect authenticated users from login/signup
const AuthRoute = ({ children }) => {
    const { user, loading } = useAuth();

    if (loading) return null;
    if (user) {
        return <Navigate to={user.role === 'professional' ? '/dashboard' : '/client-portal'} />;
    }

    return children;
};

function AppRoutes() {
    const { user, logout } = useAuth();

    return (
        <>
            <nav className="navbar">
                <div className="navbar-brand">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" /></svg>
                    SecureShare
                </div>
                <div className="navbar-nav">
                    {user ? (
                        <>
                            <span className="text-sm font-medium pr-4">Welcome, {user.name || user.email}</span>
                            <button onClick={logout} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>Logout</button>
                        </>
                    ) : (
                        <>
                            <a href="/login">Login</a>
                            <a href="/signup" className="btn btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.875rem' }}>Sign Up</a>
                        </>
                    )}
                </div>
            </nav>

            <main style={{ flex: 1, padding: '2rem 0' }}>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
                    <Route path="/signup" element={<AuthRoute><Signup /></AuthRoute>} />

                    <Route path="/dashboard" element={
                        <ProtectedRoute roleRequired="professional">
                            <Dashboard />
                        </ProtectedRoute>
                    } />

                    <Route path="/client-portal" element={
                        <ProtectedRoute roleRequired="client">
                            <ClientPortal />
                        </ProtectedRoute>
                    } />

                    <Route path="/pricing" element={
                        <ProtectedRoute roleRequired="professional">
                            <Pricing />
                        </ProtectedRoute>
                    } />
                </Routes>
            </main>
        </>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;
