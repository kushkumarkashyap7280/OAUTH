import React from 'react'
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ 
      padding: '20px', 
      fontFamily: 'Arial, sans-serif',
      maxWidth: '800px',
      margin: '0 auto'
    }}>
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        padding: '20px',
        backgroundColor: '#f5f5f5',
        borderRadius: '8px'
      }}>
        <h1>Dashboard</h1>
        <button 
          onClick={handleLogout}
          style={{
            padding: '8px 16px',
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          Logout
        </button>
      </header>

      <div style={{ 
        backgroundColor: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
      }}>
        <h2>Welcome, {user?.name}!</h2>
        
        <div style={{ marginTop: '20px' }}>
          <h3>User Information:</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '15px' }}>
            {user?.picture && (
              <img 
                src={user.picture} 
                alt="Profile" 
                style={{ 
                  width: '80px', 
                  height: '80px', 
                  borderRadius: '50%',
                  border: '2px solid #ddd'
                }}
              />
            )}
            <div>
              <p><strong>Name:</strong> {user?.name}</p>
              <p><strong>Email:</strong> {user?.email}</p>
              <p><strong>User ID:</strong> {user?.id}</p>
            </div>
          </div>
        </div>

        <div style={{ marginTop: '30px' }}>
          <h3>OAuth Demo Features:</h3>
          <ul style={{ marginTop: '15px' }}>
            <li>✅ Google OAuth 2.0 Authentication</li>
            <li>✅ Protected Routes</li>
            <li>✅ User Context Management</li>
            <li>✅ JWT Token Storage</li>
            <li>✅ Automatic Login State Persistence</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
