import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { clearCredentials } from '../api/auth'

export default function Logout() {
  const navigate = useNavigate()

  useEffect(() => {
    clearCredentials()
    navigate('/login')
  }, [navigate])

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h2>Logging out...</h2>
    </div>
  )
}