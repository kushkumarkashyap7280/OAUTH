# OAuth Frontend Implementation

This is the frontend implementation of the OAuth 2.0 authentication system using React and Google OAuth.

## 🚀 Tech Stack

- **React 18** with Vite
- **React Router DOM** for navigation
- **@react-oauth/google** for Google OAuth integration
- **Axios** for API calls
- **Context API** for state management

## 📁 Project Structure

```
src/
├── components/
│   ├── GoogleLogin.jsx       # Google OAuth login component
│   ├── Dashboard.jsx         # Protected dashboard page
│   ├── ProtectedRoute.jsx    # Route protection wrapper
│   └── ErrorPage.jsx         # 404 error page
├── context/
│   └── AuthContext.jsx       # Authentication context provider
├── apis/
│   └── userApis.js          # API calls to backend
├── App.jsx                  # Main app with routing
└── main.jsx                 # App entry point
```

## 🔐 Authentication Flow (Frontend)

### 1. **Google OAuth Integration**

```jsx
// Using @react-oauth/google library
import { useGoogleLogin } from '@react-oauth/google';

const googlelogin = useGoogleLogin({
  onSuccess: handleresponse,
  onError: handleresponse,
  // Using implicit flow - returns access_token directly
});
```

### 2. **Implicit Flow Implementation**

The frontend uses **OAuth 2.0 Implicit Flow**:

```javascript
// Google returns access token directly
{
  "access_token": "ya29.a0AQQ_BDRQdOxP5VIynScw4kCsTrBMVq2YFVbJ7ZwhcgSi...",
  "token_type": "Bearer",
  "expires_in": 3599,
  "scope": "email profile openid https://www.googleapis.com/auth/userinfo.profile",
  "authuser": "0",
  "prompt": "none"
}
```

### 3. **Authentication Context**

Central state management for user authentication:

```jsx
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Auto-check authentication on app load
  useEffect(() => {
    const savedToken = localStorage.getItem('authToken');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      setIsAuthenticated(true);
    }
    setIsLoading(false);
  }, []);
};
```

### 4. **Protected Routes**

Route protection using React Router:

```jsx
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/" replace />;
  
  return children;
};
```

### 5. **Route Structure**

```jsx
const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AuthenticatedRedirect>  {/* Redirects authenticated users to dashboard */}
        <GoogleLogin />
      </AuthenticatedRedirect>
    )
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>         {/* Protects dashboard from unauthenticated access */}
        <Dashboard />
      </ProtectedRoute>
    )
  }
]);
```

## 🔄 Complete User Flow

### **First Time Login:**
1. User visits `/` → Sees login page
2. Clicks "Sign in with Google" → Google OAuth popup
3. User authenticates with Google → Google returns `access_token`
4. Frontend sends `access_token` to backend → Backend validates with Google
5. Backend returns JWT token + user info → Frontend saves to context + localStorage
6. User automatically redirected to `/dashboard`

### **Returning User:**
1. User visits any route → AuthContext checks localStorage
2. If valid token found → Sets authenticated state
3. Routes automatically redirect based on authentication status
4. Authenticated: `/` → `/dashboard`
5. Unauthenticated: `/dashboard` → `/`

### **Logout:**
1. User clicks logout → Clears context + localStorage
2. User redirected to login page

## 🛠️ Key Features

### **Persistent Authentication**
- JWT token stored in localStorage
- User data cached for quick access
- Auto-login on page refresh

### **Smart Redirects**
- Authenticated users can't access login page
- Unauthenticated users can't access protected routes
- Seamless navigation experience

### **Error Handling**
- Network error handling for API calls
- Invalid token cleanup
- Graceful fallbacks for auth failures

## 📡 API Integration

### **Google Login API Call**

```javascript
// userApis.js
export const googleLoginApi = (access_token) => {
  return userApis.post("/googlelogin", { access_token }, {
    withCredentials: true,
  });
};

// GoogleLogin.jsx
const handleresponse = async(response) => {
  if (response.access_token) {
    const result = await googleLoginApi(response.access_token);
    
    if (result.data.success) {
      login(result.data.token, result.data.user);  // Context login
      navigate('/dashboard');                       // Redirect
    }
  }
};
```

## 🔧 Environment Setup

### **Required Environment Variables**

```env
# .env
VITE_GOOGLE_CLIENT_ID="your-google-client-id"
```

### **Google Console Configuration**

**Authorized JavaScript origins:**
```
http://localhost:5173
```

**Authorized redirect URIs:**
```
http://localhost:5173
```

## 🚀 Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment:**
   ```bash
   cp .env.example .env
   # Add your Google Client ID
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Access application:**
   ```
   http://localhost:5173
   ```

## 🔍 Code Examples

### **Using Auth Context in Components**

```jsx
import { useAuth } from '../context/AuthContext';

function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();
  
  if (!isAuthenticated) {
    return <div>Please login</div>;
  }
  
  return (
    <div>
      <h1>Welcome, {user.name}!</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### **Making Authenticated API Calls**

```jsx
import { useAuth } from '../context/AuthContext';

function ApiComponent() {
  const { token } = useAuth();
  
  const fetchData = async () => {
    const response = await axios.get('/api/protected-endpoint', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    return response.data;
  };
}
```

## 🛡️ Security Considerations

- **Token Storage**: JWT stored in localStorage (consider httpOnly cookies for production)
- **CORS**: Configured for secure cross-origin requests
- **Token Expiration**: Automatic cleanup of invalid tokens
- **Protected Routes**: All sensitive routes properly guarded

This frontend implementation provides a secure, user-friendly OAuth authentication experience with persistent login state and proper route protection.
