import { Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login'
import Callback from './pages/Callback'
import Logout from './pages/Logout'
import Profiles from './pages/Profiles'
import Dashboard from './pages/Dashboard'
import { getCredentials } from './api/auth'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null)

  useEffect(() => {
    const creds = getCredentials()
    setIsAuthenticated(!!creds)
  }, [])

  if (isAuthenticated === null) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div>
      <header className="header">
        <div className="container">
          <h1>Insighta Labs+</h1>
          {isAuthenticated && (
            <nav className="nav">
              <a href="/profiles">Profiles</a>
              <a href="/dashboard">Dashboard</a>
            </nav>
          )}
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/callback" element={<Callback />} />
          <Route path="/logout" element={
            isAuthenticated ? (
              <Logout />
            ) : (
              <Navigate to="/login" />
            )
          } />
          <Route path="/login" element={
            isAuthenticated ? <Navigate to="/profiles" /> : <Login />
          } />
          <Route path="/profiles" element={
            isAuthenticated ? <Profiles /> : <Navigate to="/login" />
          } />
          <Route path="/dashboard" element={
            isAuthenticated ? <Dashboard /> : <Navigate to="/login" />
          } />
          <Route path="/" element={<Navigate to="/profiles" />} />
        </Routes>
      </main>
    </div>
  )
}

export default App