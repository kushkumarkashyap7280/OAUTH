import {createBrowserRouter, RouterProvider, Navigate} from "react-router-dom"
import { GoogleOAuthProvider } from "@react-oauth/google";
import { AuthProvider, useAuth } from "./context/AuthContext";
import GoogleLogin from "./components/GoogleLogin";
import Dashboard from "./components/Dashboard";
import ErrorPage from "./components/ErrorPage";
import ProtectedRoute from "./components/ProtectedRoute";

const Googlewrapper = ({children}) => {
  return (
    <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
      {children}
    </GoogleOAuthProvider>
  )
}

// Component to handle authenticated user redirects
const AuthenticatedRedirect = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh' 
      }}>
        <div>Loading...</div>
      </div>
    );
  }

  // If user is already authenticated, redirect to dashboard
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  // If not authenticated, show login page
  return children;
};

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AuthenticatedRedirect>
        <Googlewrapper>
          <GoogleLogin />
        </Googlewrapper>
      </AuthenticatedRedirect>
    )
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    )
  },
  {
    path: "*",
    element: <ErrorPage />
  }
]);

function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  )
}

export default App
