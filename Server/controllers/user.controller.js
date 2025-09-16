
import axios from "axios";
import { google } from "googleapis";
import User from "../models/user.model.js"

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  'postmessage' // This is correct for @react-oauth/google
);

export const googleLogin = async (req, res) => {
  try {
    const { access_token } = req.body;

    if (!access_token) {
      return res.status(400).json({
        success: false,
        message: "Access token is required",
      });
    }

    console.log('Processing access token:', access_token.substring(0, 20) + '...');

    // Use the access token to get user info from Google
    const response = await axios.get(
      `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
    );

    const { email, name, picture, id } = response.data;

    if (!email || !id) {
      return res.status(400).json({
        success: false,
        message: "Unable to get user information from Google",
      });
    }

    console.log('User info received:', { email, name, id });

    // Check if user already exists
    let user = await User.findOne({ googleId: id });
    if (!user) {
      // Create a new user
      user = await User.create({
        googleId: id,
        email,
        name,
        picture,
      });
      console.log('New user created:', user.email);
    } else {
      console.log('Existing user found:', user.email);
    }

    // Generate JWT token
    const token = user.generateAuthToken();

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
    console.error("Error during Google authentication:", error.response?.data || error.message);
    res.status(401).json({
      success: false,
      message: "Authentication failed",
      error: error.response?.data?.error_description || error.message,
    });
  }
}


export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Assuming user ID is stored in req.user by auth middleware
    const user = await User.findById(userId).select('-googleId'); // Exclude googleId for privacy

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        picture: user.picture,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      },
    });
  } catch (error) {
    console.error("Error fetching user profile:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
}

export const logout = (req, res) => {
  // Since we're using JWTs, logout can be handled on the client side by deleting the token.
  // Optionally, you could implement token blacklisting on the server side if needed.
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
}

export default {
  googleLogin,
  getUserProfile,
  logout,
};