import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { saveCredentials, Credentials } from '../api/auth'

export default function Callback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  useEffect(() => {
    const access_token = searchParams.get('access_token')
    const refresh_token = searchParams.get('refresh_token')
    const username = searchParams.get('username')
    const role = searchParams.get('role')

    if (access_token && refresh_token && username && role) {
      const credentials: Credentials = {
        access_token,
        refresh_token,
        username,
        role,
      }
      saveCredentials(credentials)
      navigate('/profiles')
    }
  }, [searchParams, navigate])

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h2>Completing GitHub Login...</h2>
    </div>
  )
}