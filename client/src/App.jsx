import React, { useEffect, useState } from 'react'
import { Route, Routes, useNavigate, Navigate } from 'react-router-dom'
import Profile from './pages/Profile.jsx'

export default function App() {
  const navigate = useNavigate()
  const [token, setToken] = useState(localStorage.getItem('token'))

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }, [token])

  function logout() {
    setToken(null)
    navigate('/profile')
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Recruitment App</h1>
        <nav>
          {token && <button className="linklike" onClick={logout}>Logout</button>}
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Profile token={token} onLogin={setToken} />} />
          <Route path="/profile" element={<Profile token={token} onLogin={setToken} />} />
          <Route path="*" element={<Navigate to="/profile" replace />} />
        </Routes>
      </main>

      <footer className="footer"></footer>
    </div>
  )
}
