import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getProfiles, createProfile, deleteProfile, exportProfilesCsv, getCredentials } from '../api/auth'

export default function Profiles() {
  const [page, setPage] = useState(1)
  const [filters, setFilters] = useState({
    gender: '',
    country_id: '',
    age_group: '',
    search: ''
  })
  const [newProfileName, setNewProfileName] = useState('')
  const credentials = getCredentials()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ['profiles', page, filters],
    queryFn: () => getProfiles({ page, limit: 10, ...filters })
  })

  const createMutation = useMutation({
    mutationFn: createProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
      setNewProfileName('')
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProfile,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profiles'] })
    }
  })

  const handleExport = async () => {
    const csv = await exportProfilesCsv(filters)
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'profiles.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setPage(1)
  }

  return (
    <div>
      {credentials?.role === 'admin' && (
        <div className="card">
          <h3>Create New Profile</h3>
          <div style={{display: 'flex', gap: '10px', marginTop: '10px'}}>
            <input
              type="text"
              className="input"
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="Enter name"
              style={{flex: 1}}
            />
            <button 
              className="btn" 
              onClick={() => createMutation.mutate(newProfileName)}
              disabled={createMutation.isPending || !newProfileName}
            >
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
          </div>
          {createMutation.isError && (
            <div className="error" style={{marginTop: '10px'}}>Failed to create profile</div>
          )}
          {createMutation.isSuccess && (
            <div className="success" style={{marginTop: '10px'}}>Profile created successfully</div>
          )}
        </div>
      )}

      <div className="card">
        <h3>Filters</h3>
        <div className="filters">
          <input
            type="text"
            className="input"
            placeholder="Search by name..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
          <select
            className="select"
            value={filters.gender}
            onChange={(e) => handleFilterChange('gender', e.target.value)}
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>
          <select
            className="select"
            value={filters.age_group}
            onChange={(e) => handleFilterChange('age_group', e.target.value)}
          >
            <option value="">All Age Groups</option>
            <option value="child">Child</option>
            <option value="teenager">Teenager</option>
            <option value="adult">Adult</option>
            <option value="senior">Senior</option>
          </select>
          <button className="btn btn-secondary" onClick={handleExport}>
            Export CSV
          </button>
        </div>
      </div>

      <div className="card">
        <h3>Profiles ({data?.total || 0})</h3>
        
        {isLoading && <div className="loading">Loading profiles...</div>}
        
        {error && <div className="error">Failed to load profiles</div>}
        
        {data && (
          <>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Gender</th>
                  <th>Age Group</th>
                  <th>Country</th>
                  {credentials?.role === 'admin' && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {data.data.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{textAlign: 'center'}}>No profiles found</td>
                  </tr>
                ) : (
                  data.data.map(profile => (
                    <tr key={profile.id}>
                      <td>{profile.name}</td>
                      <td>{profile.gender || 'N/A'}</td>
                      <td>{profile.age_group || 'N/A'}</td>
                      <td>{profile.country_id || 'N/A'}</td>
                      {credentials?.role === 'admin' && (
                        <td>
                          <button 
                            className="btn btn-secondary"
                            onClick={() => deleteMutation.mutate(profile.id)}
                            disabled={deleteMutation.isPending}
                            style={{padding: '5px 10px', fontSize: '12px'}}
                          >
                            Delete
                          </button>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="pagination">
              <button 
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
              >
                Previous
              </button>
              <span style={{padding: '10px'}}>
                Page {data.page} of {data.pages}
              </span>
              <button 
                className="btn btn-secondary"
                onClick={() => setPage(p => Math.min(data.pages, p + 1))}
                disabled={page >= data.pages}
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}