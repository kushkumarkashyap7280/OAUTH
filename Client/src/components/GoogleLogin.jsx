import React from 'react'
import {useGoogleLogin}  from '@react-oauth/google';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { googleLoginApi } from '../apis/userApis';

function GoogleLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleresponse = async(response) => {
    try {
      console.log('Google response:', response);
      
      // Handle access token (implicit flow)
      if (response.access_token) {
        const result = await googleLoginApi(response.access_token);
        console.log('Backend response:', result.data);
        
        if (result.data.success) {
          // Use context login function instead of directly setting localStorage
          login(result.data.token, result.data.user);
          console.log('Login successful');
          
          // Navigate to dashboard
          navigate('/dashboard');
        }
      }
    } catch (error) {
      console.error('Authentication error:', error);
    }
  }

  const googlelogin = useGoogleLogin({
    onSuccess: handleresponse,
    onError: handleresponse,
    // Using implicit flow - no 'flow' parameter needed
  });

  
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      justifyContent: 'center', 
      alignItems: 'center', 
      height: '100vh',
      fontFamily: 'Arial, sans-serif'
    }}>
      <h1>Welcome to OAuth Demo</h1>
      <p>Please sign in to continue</p>
      <button 
        onClick={() => googlelogin()}
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          backgroundColor: '#4285f4',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginTop: '20px'
        }}
      >
        Sign in with Google
      </button>
    </div>
  )
}

export default GoogleLogin;
