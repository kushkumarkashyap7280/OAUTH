# OAuth Backend Implementation

This is the backend implementation of the OAuth 2.0 authentication system using Node.js, Express, and MongoDB.

## 🚀 Tech Stack

- **Node.js** with Express.js
- **MongoDB** with Mongoose ODM
- **Google APIs** for OAuth verification
- **JWT** for token generation
- **Axios** for HTTP requests
- **CORS** for cross-origin requests

## 📁 Project Structure

```
├── controllers/
│   └── user.controller.js    # Authentication logic
├── models/
│   └── user.model.js        # User schema and methods
├── routes/
│   └── user.routes.js       # API routes
├── config/
│   ├── db.config.js         # MongoDB connection
│   └── googleOauth.config.js # Google OAuth setup
├── middlewares/             # Custom middleware
├── utils/                   # Utility functions
├── .env                     # Environment variables
└── index.js                # Server entry point
```

## 🔐 OAuth Backend Flow

### 1. **Access Token Validation**

The backend receives an `access_token` from the frontend and validates it with Google:

```javascript
// controllers/user.controller.js
export const googleLogin = async (req, res) => {
  try {
    const { access_token } = req.body;

    // Validate access token with Google's userinfo endpoint
    const response = await axios.get(
      `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
    );

    const { email, name, picture, id } = response.data;
    
    // Process user data...
  } catch (error) {
    res.status(401).json({ success: false, message: "Authentication failed" });
  }
};
```

### 2. **Google API Integration**

Direct integration with Google's OAuth 2.0 API:

```javascript
// Using Google's userinfo endpoint
const googleApiUrl = `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`;

// Response from Google
{
  "id": "116698474487076361625",
  "email": "user@gmail.com", 
  "verified_email": true,
  "name": "John Doe",
  "given_name": "John",
  "family_name": "Doe",
  "picture": "https://lh3.googleusercontent.com/a/...",
  "locale": "en"
}
```

### 3. **User Management**

MongoDB integration for user persistence:

```javascript
// models/user.model.js
const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  picture: { type: String }
}, { timestamps: true });

// JWT token generation method
userSchema.methods.generateAuthToken = function () {
  const token = jwt.sign(
    { id: this._id }, 
    process.env.JWT_SECRET, 
    { expiresIn: process.env.JWT_EXPIRES_IN }
  );
  return token;
};
```

### 4. **Authentication Controller Logic**

Complete authentication flow:

```javascript
export const googleLogin = async (req, res) => {
  try {
    const { access_token } = req.body;

    // Step 1: Validate token with Google
    const response = await axios.get(
      `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
    );
    
    const { email, name, picture, id } = response.data;

    // Step 2: Find or create user
    let user = await User.findOne({ googleId: id });
    if (!user) {
      user = await User.create({
        googleId: id,
        email,
        name,
        picture,
      });
    }

    // Step 3: Generate JWT token
    const token = user.generateAuthToken();

    // Step 4: Return success response
    res.status(200).json({
      success: true,
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
      },
    });
  } catch (error) {
    console.error("Authentication error:", error);
    res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: error.message,
    });
  }
};
```

## 🔧 Database Configuration

### **MongoDB Connection**

```javascript
// config/db.config.js
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(`${process.env.MONGO_URI}${process.env.DB_NAME}`);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    
    // Connection event handlers
    mongoose.connection.on('connected', () => {
      console.log('Mongoose connected to DB');
    });

    mongoose.connection.on('error', (err) => {
      console.error(`Mongoose connection error: ${err.message}`);
    });

    return conn;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};
```

### **User Schema Design**

```javascript
// models/user.model.js
const userSchema = new mongoose.Schema(
  {
    googleId: {
      type: String,
      required: true,
      unique: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    name: {
      type: String,
      required: true,
    },
    picture: {
      type: String,
    },
  },
  { timestamps: true }  // Adds createdAt and updatedAt
);
```

## 🛡️ Security & Middleware

### **CORS Configuration**

```javascript
// index.js
app.use(cors({
  origin: 'http://localhost:5173',  // Frontend URL
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true,
}));
```

### **JWT Implementation**

```javascript
// JWT token structure
{
  "id": "64f1a2b3c4d5e6f7g8h9i0j1",  // User's MongoDB _id
  "iat": 1693920000,                  // Issued at
  "exp": 1693963200                   // Expires at (12 hours)
}

// JWT verification (for protected routes)
const verifyToken = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Invalid token' });
  }
};
```

## 🌐 API Endpoints

### **Authentication Routes**

```javascript
// routes/user.routes.js
import express from 'express';
import { googleLogin } from '../controllers/user.controller.js';

const router = express.Router();

// POST /api/v1/users/googlelogin
router.post('/googlelogin', googleLogin);

export default router;
```

### **API Request/Response Examples**

**Request:**
```javascript
POST /api/v1/users/googlelogin
Content-Type: application/json

{
  "access_token": "ya29.a0AQQ_BDRQdOxP5VIynScw4kCsTrBMVq2YFVbJ7ZwhcgSi..."
}
```

**Success Response:**
```javascript
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64f1a2b3c4d5e6f7g8h9i0j1",
    "email": "user@gmail.com",
    "name": "John Doe",
    "picture": "https://lh3.googleusercontent.com/a/..."
  }
}
```

**Error Response:**
```javascript
{
  "success": false,
  "message": "Authentication failed",
  "error": "Invalid access token"
}
```

## 🔧 Environment Configuration

### **Required Environment Variables**

```env
# .env
PORT=5000

# Google OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# MongoDB
MONGO_URI="mongodb+srv://username:password@cluster.mongodb.net/"
DB_NAME="OAuth"

# JWT
JWT_SECRET="your-super-secret-jwt-key"
JWT_EXPIRES_IN="1d"
```

## 🚀 Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment:**
   ```bash
   cp .env.sample .env
   # Configure all environment variables
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Server runs on:**
   ```
   http://localhost:5000
   ```

## 🔍 Error Handling

### **Common Error Scenarios**

```javascript
// Invalid access token
{
  "error": {
    "code": 401,
    "message": "Invalid Credentials",
    "status": "UNAUTHENTICATED"
  }
}

// Network errors
catch (error) {
  if (error.response?.status === 401) {
    return res.status(401).json({
      success: false,
      message: "Invalid access token"
    });
  }
  
  if (error.code === 'ECONNREFUSED') {
    return res.status(503).json({
      success: false,
      message: "Google API unavailable"
    });
  }
}
```

## 📊 Logging & Monitoring

### **Request Logging**

```javascript
// Add to controllers for debugging
console.log('Processing access token:', access_token.substring(0, 20) + '...');
console.log('User info received:', { email, name, id });
console.log('User authentication successful:', user.email);
```

## 🔒 Production Considerations

### **Security Best Practices**

1. **Environment Variables**: Never commit secrets to version control
2. **CORS**: Configure specific origins in production
3. **Rate Limiting**: Implement rate limiting for auth endpoints
4. **HTTPS**: Always use HTTPS in production
5. **JWT Expiration**: Use short-lived tokens with refresh mechanism
6. **Input Validation**: Validate all incoming data
7. **Error Handling**: Don't expose sensitive error details

### **Performance Optimizations**

1. **Database Indexing**: Index googleId and email fields
2. **Connection Pooling**: Configure MongoDB connection pool
3. **Caching**: Cache user data for frequent requests
4. **Compression**: Use gzip compression for responses

## 📈 Monitoring & Health Checks

```javascript
// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    mongodb: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'
  });
});
```

This backend implementation provides a robust, secure OAuth authentication system with comprehensive error handling and production-ready features.