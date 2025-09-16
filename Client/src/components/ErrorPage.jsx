import React from 'react'
import { useNavigate } from 'react-router-dom'
function ErrorPage() {
  const navigate = useNavigate();

  const handleRedirect = () => {
    navigate("/");
  }

  return (
    <div>
        <h1>Error 404: Page Not Found</h1>
        <button onClick={handleRedirect}>Go to Home</button>
    </div>
  )
}


export default ErrorPage
