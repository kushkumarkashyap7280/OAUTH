# OAuth 2.0 Authentication Demo

This repository demonstrates a complete implementation of OAuth 2.0 authentication using Google OAuth with React frontend and Node.js backend, featuring protected routes and persistent authentication.

## 🏗️ Project Architecture

```
OAUTH/
├── Client/          # React frontend with OAuth integration
├── Server/          # Node.js backend with Google OAuth validation  
├── screenshots/     # OAuth flow demonstration images
└── README.md       # This comprehensive guide
```

## 🔄 OAuth Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend as React Frontend
    participant Google as Google OAuth
    participant Backend as Node.js Backend
    participant DB as MongoDB

    User->>Frontend: 1. Visits app (/)
    Frontend->>User: 2. Shows login page
    User->>Frontend: 3. Clicks "Sign in with Google"
    Frontend->>Google: 4. Redirects to Google OAuth
    Google->>User: 5. Shows Google login/consent
    User->>Google: 6. Authenticates & grants permission
    Google->>Frontend: 7. Returns access_token (Implicit Flow)
    Frontend->>Backend: 8. POST /api/v1/users/googlelogin { access_token }
    Backend->>Google: 9. Validates token with Google API
    Google->>Backend: 10. Returns user info (email, name, picture)
    Backend->>DB: 11. Find/Create user in database
    DB->>Backend: 12. User data
    Backend->>Backend: 13. Generate JWT token
    Backend->>Frontend: 14. Returns { success, token, user }
    Frontend->>Frontend: 15. Save to localStorage & Context
    Frontend->>User: 16. Redirect to /dashboard
```

## 🔐 What is OAuth 2.0?

OAuth (Open Authorization) 2.0 is an authorization framework that enables applications to obtain limited access to user accounts on an HTTP service. It works by delegating user authentication to the service that hosts the user account and authorizing third-party applications to access the user account.

### Key Benefits:
- **No Password Sharing**: Users never share passwords with third-party apps
- **Limited Access**: Apps only get specific permissions (scopes)
- **Revokable**: Users can revoke access anytime
- **Standardized**: Industry-standard protocol used by major platforms

## 🔄 OAuth 2.0 Grant Types Explained

OAuth 2.0 defines several grant types (ways to obtain access tokens). Here are the main ones:

### 1. 🔹 **Authorization Code Flow** (Most Secure)

**Best for**: Server-side web applications that can securely store secrets

**How it works:**
```mermaid
sequenceDiagram
    participant Client
    participant User
    participant AuthServer as Authorization Server
    participant ResourceServer as Resource Server

    Client->>User: 1. Redirect to authorization URL
    User->>AuthServer: 2. Authenticate & consent
    AuthServer->>Client: 3. Returns authorization code
    Client->>AuthServer: 4. Exchange code + client_secret for tokens
    AuthServer->>Client: 5. Returns access_token + refresh_token
    Client->>ResourceServer: 6. API calls with access_token
```

**Pros:**
- ✅ Most secure (client secret never exposed to browser)
- ✅ Supports refresh tokens for long-lived access
- ✅ Recommended for server-side applications

**Cons:**
- ❌ Requires backend server
- ❌ More complex implementation

**Implementation Example:**
```javascript
// Frontend: Redirect to Google
window.location.href = `https://accounts.google.com/oauth/authorize?
  client_id=${CLIENT_ID}&
  redirect_uri=${REDIRECT_URI}&
  response_type=code&
  scope=email profile`;

// Backend: Exchange code for token
const { data } = await axios.post('https://oauth2.googleapis.com/token', {
  client_id: process.env.GOOGLE_CLIENT_ID,
  client_secret: process.env.GOOGLE_CLIENT_SECRET,
  code: authorizationCode,
  grant_type: 'authorization_code',
  redirect_uri: REDIRECT_URI
});
```

### 2. 🔸 **Implicit Flow** (Our Implementation)

**Best for**: Single-page applications (SPAs) that can't securely store secrets

**How it works:**
```mermaid
sequenceDiagram
    participant SPA as Single Page App
    participant User
    participant AuthServer as Authorization Server
    participant ResourceServer as Resource Server

    SPA->>User: 1. Redirect to authorization URL
    User->>AuthServer: 2. Authenticate & consent
    AuthServer->>SPA: 3. Returns access_token directly (in URL fragment)
    SPA->>ResourceServer: 4. API calls with access_token
```

**Pros:**
- ✅ Simple implementation for SPAs
- ✅ No backend required for token exchange
- ✅ Fast - one redirect cycle

**Cons:**
- ❌ Less secure (token exposed in browser)
- ❌ No refresh tokens
- ❌ Shorter token lifetimes

**Our Implementation:**
```javascript
// Frontend: Using @react-oauth/google
const googleLogin = useGoogleLogin({
  onSuccess: (response) => {
    // response.access_token available immediately
    sendToBackend(response.access_token);
  },
  // No flow specified = implicit flow
});
```

### 3. 🔹 **Client Credentials Flow**

**Best for**: Machine-to-machine authentication (no user involved)

**How it works:**
```mermaid
sequenceDiagram
    participant App as Application
    participant AuthServer as Authorization Server
    participant ResourceServer as Resource Server

    App->>AuthServer: 1. POST credentials (client_id + client_secret)
    AuthServer->>App: 2. Returns access_token
    App->>ResourceServer: 3. API calls with access_token
```

**Use Cases:**
- Microservices authentication
- Server-to-server API calls
- Background jobs accessing APIs

**Example:**
```javascript
const { data } = await axios.post('https://oauth2.googleapis.com/token', {
  client_id: process.env.CLIENT_ID,
  client_secret: process.env.CLIENT_SECRET,
  grant_type: 'client_credentials',
  scope: 'https://www.googleapis.com/auth/analytics.readonly'
});
```

### 4. 🔸 **Resource Owner Password Credentials Flow**

**Best for**: Trusted applications owned by the resource owner

**How it works:**
```mermaid
sequenceDiagram
    participant App as Trusted Application
    participant User
    participant AuthServer as Authorization Server

    User->>App: 1. Provides username + password
    App->>AuthServer: 2. POST credentials + client credentials
    AuthServer->>App: 3. Returns access_token
```

**⚠️ Security Concerns:**
- User credentials are exposed to the application
- Only use for trusted, first-party applications
- Generally discouraged in favor of other flows

### 5. 🔹 **PKCE (Proof Key for Code Exchange)**

**Enhancement for**: Authorization Code Flow for public clients

**Best for**: Mobile apps and SPAs that can't store secrets securely

**How it works:**
```mermaid
sequenceDiagram
    participant App as Mobile/SPA App
    participant User
    participant AuthServer as Authorization Server

    App->>App: 1. Generate code_verifier + code_challenge
    App->>User: 2. Redirect with code_challenge
    User->>AuthServer: 3. Authenticate & consent
    AuthServer->>App: 4. Returns authorization code
    App->>AuthServer: 5. Exchange code + code_verifier for tokens
    AuthServer->>App: 6. Returns access_token
```

**Benefits:**
- ✅ Secure for public clients (no client secret needed)
- ✅ Protects against authorization code interception
- ✅ Recommended for mobile and SPA applications

## 🚀 **Our Implementation Choice: Implicit Flow**

We chose the **Implicit Flow** for this demo because:

1. **Simplicity**: Perfect for learning OAuth concepts
2. **SPA-Friendly**: Works great with React applications
3. **Quick Setup**: No complex redirect handling needed
4. **@react-oauth/google**: Library optimized for implicit flow

### Alternative Implementations:

#### **Option A: Authorization Code Flow with PKCE**
```javascript
// More secure for production SPAs
const googleLogin = useGoogleLogin({
  flow: 'auth-code',
  onSuccess: async (codeResponse) => {
    // Send code to backend for token exchange
    await exchangeCodeForToken(codeResponse.code);
  },
});
```

#### **Option B: Server-Side Authorization Code Flow**
```javascript
// Traditional server-side redirect flow
app.get('/auth/google', (req, res) => {
  const authUrl = `https://accounts.google.com/oauth/authorize?
    client_id=${CLIENT_ID}&
    redirect_uri=${REDIRECT_URI}&
    response_type=code&
    scope=email profile`;
  res.redirect(authUrl);
});
```

## 🛡️ Security Considerations by Flow Type

| Flow Type | Security Level | Use Case | Token Storage |
|-----------|---------------|----------|---------------|
| Authorization Code | 🟢 High | Server-side apps | Server-side secure storage |
| Authorization Code + PKCE | 🟢 High | SPAs, Mobile apps | Secure storage with PKCE |
| Implicit | 🟡 Medium | SPAs (legacy) | Browser storage (less secure) |
| Client Credentials | 🟢 High | Machine-to-machine | Server-side secure storage |
| Password | 🔴 Low | Trusted first-party only | Not recommended |

## 🎯 **When to Use Each Flow**

### ✅ **Use Authorization Code Flow when:**
- Building server-side web applications
- Can securely store client secrets
- Need long-lived access (refresh tokens)
- Maximum security is required

### ✅ **Use Implicit Flow when:**
- Building simple SPAs or demos
- Cannot securely store client secrets
- Need quick implementation
- Short-lived sessions are acceptable

### ✅ **Use Client Credentials when:**
- Server-to-server communication
- No user interaction needed
- Microservices authentication
- API-to-API calls

### ✅ **Use PKCE when:**
- Building mobile applications
- SPAs that need high security
- Cannot store client secrets
- Want Authorization Code benefits without secrets

## 🚀 Getting Started

### **Prerequisites:**
- Node.js 18+
- MongoDB (local or cloud)
- Google Cloud Console project

### **Quick Start:**

1. **Clone the repository:**
   ```bash
   git clone https://github.com/kushkumarkashyap7280/OAUTH.git
   cd OAUTH
   ```

2. **Set up Google OAuth:**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create a new project or select existing
   - Enable Google+ API
   - Create OAuth 2.0 credentials
   - Configure authorized origins and redirect URIs

3. **Configure Backend:**
   ```bash
   cd Server
   cp .env.sample .env
   # Edit .env with your credentials
   npm install
   npm run dev
   ```

4. **Configure Frontend:**
   ```bash
   cd Client  
   cp .env.example .env
   # Add your Google Client ID
   npm install
   npm run dev
   ```

5. **Test the application:**
   - Open `http://localhost:5173`
   - Click "Sign in with Google"
   - Complete OAuth flow
   - Access protected dashboard

## 📚 Additional Resources

### **OAuth 2.0 Specifications:**
- [RFC 6749 - OAuth 2.0 Authorization Framework](https://tools.ietf.org/html/rfc6749)
- [RFC 7636 - PKCE](https://tools.ietf.org/html/rfc7636)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)

### **Security Best Practices:**
- [OAuth 2.0 Security Best Practices](https://datatracker.ietf.org/doc/html/draft-ietf-oauth-security-topics)
- [OAuth 2.0 Threat Model](https://tools.ietf.org/html/rfc6819)

This implementation demonstrates OAuth 2.0 concepts in a practical, production-ready application with comprehensive security considerations and multiple implementation options.

2. **Implicit Flow**: Designed for client-side applications
   - Similar to authorization code flow but returns token directly
   - Less secure but simpler for browser-based applications
   - Being phased out in favor of Authorization Code Flow with PKCE

3. **Client Credentials Flow**: Used for machine-to-machine authentication
   - No user interaction required
   - Application authenticates directly with authorization server
   - Used for accessing application's own resources, not user resources

4. **PKCE (Proof Key for Code Exchange)**: Extension to Authorization Code flow
   - Adds additional security for public clients
   - Protects against authorization code interception
   - Recommended for mobile and single-page applications

## OAuth Flow Diagram

The following diagram illustrates the standard OAuth 2.0 Authorization Code flow:

![OAuth Flow](./screenshots/Screenshot%20From%202025-09-15%2012-37-04.png)

## Implementation Guide

This repository demonstrates OAuth implementation with:

### Frontend (Client)
- Located in the `/client` directory
- Handles user interface for authentication
- Manages redirects to authorization server
- Stores and uses tokens for API requests

### Backend (Server)
- Located in the `/server` directory
- Implements OAuth client functionality
- Exchanges authorization codes for tokens
- Validates tokens and handles refresh

## Security Best Practices

When implementing OAuth:

1. **Always use HTTPS** for all OAuth-related traffic
2. **Validate all tokens** on the server side
3. **Store tokens securely** and never expose them in URLs
4. **Implement proper state parameter** to prevent CSRF attacks
5. **Use short-lived access tokens** with refresh tokens
6. **Validate redirect URIs** to prevent open redirector attacks
7. **Implement PKCE** for mobile and SPA applications




