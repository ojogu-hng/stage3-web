import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { loginDev, getCredentials, BASE_URL } from '../api/auth'

export default function Login() {
  const [username, setUsername] = useState('')
  const [pin, setPin] = useState('123456')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const creds = getCredentials()
    if (creds) {
      navigate('/profiles')
    }
  }, [navigate])

  const handleGithubLogin = async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/login`)
      const data = await response.json()
      
      if (data.authorization_url) {
        window.location.href = data.authorization_url
      }
    } catch (err) {
      setError('Failed to initiate GitHub login')
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await loginDev(username, pin)
      navigate('/profiles')
    } catch (err) {
      setError('Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <h2>Login to Insighta Labs+</h2>
        
        {error && <div className="error">{error}</div>}

        <button 
          type="button" 
          className="btn-github" 
          onClick={handleGithubLogin}
          style={{width: '100%', marginBottom: '20px', background: '#333'}}
        >
          Login with GitHub
        </button>

        <div style={{textAlign: 'center', margin: '15px 0', color: '#999'}}>or</div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              className="input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>

          <div className="form-group">
            <label>PIN Code</label>
            <input
              type="text"
              className="input"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Enter PIN"
              required
            />
          </div>

          <button type="submit" className="btn" disabled={loading} style={{width: '100%'}}>
            {loading ? 'Logging in...' : 'Login (Dev Mode)'}
          </button>
        </form>
      </div>
    </div>
  )
}