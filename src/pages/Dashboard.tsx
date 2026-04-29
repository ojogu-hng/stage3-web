import { getCredentials, logout } from '../api/auth'
import { useNavigate, Link } from 'react-router-dom'

export default function Dashboard() {
  const credentials = getCredentials()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div>
      <div className="card">
        <h2>Dashboard</h2>
        
        <div className="user-info" style={{marginTop: '20px'}}>
          <div>
            <strong>Username:</strong> {credentials?.username}
          </div>
          <div>
            <strong>Role:</strong> {credentials?.role}
          </div>
        </div>

        <div style={{marginTop: '20px'}}>
          <h3>Quick Actions</h3>
          <ul style={{marginTop: '10px', paddingLeft: '20px'}}>
            <li><Link to="/profiles">View Profiles</Link></li>
            {credentials?.role === 'admin' && (
              <li><Link to="/profiles">Create New Profile</Link></li>
            )}
            <li><Link to="/profiles">Export Profiles to CSV</Link></li>
          </ul>
        </div>

        <button 
          className="btn" 
          onClick={handleLogout}
          style={{marginTop: '20px'}}
        >
          Logout
        </button>
      </div>
    </div>
  )
}