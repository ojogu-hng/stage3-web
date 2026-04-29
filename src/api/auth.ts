const BASE_URL = "https://4mlncfwr-8000.uks1.devtunnels.ms"
export { BASE_URL }

export interface User {
  id: string
  username: string
  email?: string
  role: string
}

export interface Credentials {
  access_token: string
  refresh_token: string
  username: string
  role: string
}

export interface Profile {
  id: string
  name: string
  gender?: string
  gender_probability?: number
  sample_size?: number
  age?: number
  age_group?: string
  country_id?: string
  country_probability?: number
  created_at: string
}

export interface ProfilesResponse {
  status: string
  count: number
  page: number
  limit: number
  total: number
  pages: number
  data: Profile[]
}

const CREDENTIALS_KEY = "insighta_credentials"

export function getCredentials(): Credentials | null {
  const data = localStorage.getItem(CREDENTIALS_KEY)
  return data ? JSON.parse(data) : null
}

export function saveCredentials(credentials: Credentials): void {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials))
}

export function clearCredentials(): void {
  localStorage.removeItem(CREDENTIALS_KEY)
}

function getHeaders(): HeadersInit {
  const credentials = getCredentials()
  return {
    "Content-Type": "application/json",
    ...(credentials ? { Authorization: `Bearer ${credentials.access_token}` } : {})
  }
}

export async function loginDev(username: string, pin: string): Promise<Credentials> {
  const response = await fetch(`${BASE_URL}/auth/dev`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: pin, username })
  })
  
  if (!response.ok) {
    throw new Error("Login failed")
  }
  
  const data = await response.json()
  const credentials: Credentials = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    username: data.user.username,
    role: data.user.role
  }
  saveCredentials(credentials)
  return credentials
}

export async function loginWithGithub(code: string, state: string): Promise<Credentials> {
  const response = await fetch(`${BASE_URL}/auth/callback?code=${code}&state=${state}`)
  
  if (!response.ok) {
    throw new Error("Login failed")
  }
  
  const data = await response.json()
  const credentials: Credentials = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    username: data.user.username,
    role: data.user.role
  }
  saveCredentials(credentials)
  return credentials
}

export async function refreshToken(): Promise<boolean> {
  const credentials = getCredentials()
  if (!credentials) return false
  
  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: credentials.refresh_token })
  })
  
  if (!response.ok) {
    clearCredentials()
    return false
  }
  
  const data = await response.json()
  credentials.access_token = data.access_token
  credentials.refresh_token = data.refresh_token
  saveCredentials(credentials)
  return true
}

export async function logout(): Promise<void> {
  const credentials = getCredentials()
  if (credentials) {
    try {
      await fetch(`${BASE_URL}/auth/logout`, { method: "POST" })
    } catch {}
  }
  clearCredentials()
}

export async function getProfiles(params: {
  page?: number
  limit?: number
  gender?: string
  country_id?: string
  age_group?: string
  search?: string
}): Promise<ProfilesResponse> {
  const searchParams = new URLSearchParams()
  if (params.page) searchParams.set("page", String(params.page))
  if (params.limit) searchParams.set("limit", String(params.limit))
  if (params.gender) searchParams.set("gender", params.gender)
  if (params.country_id) searchParams.set("country_id", params.country_id)
  if (params.age_group) searchParams.set("age_group", params.age_group)
  if (params.search) searchParams.set("search", params.search)
  
  const response = await fetch(`${BASE_URL}/api/v1/profiles?${searchParams}`, {
    headers: getHeaders()
  })
  
  if (!response.ok) {
    throw new Error("Failed to fetch profiles")
  }
  
  return response.json()
}

export async function createProfile(name: string): Promise<Profile> {
  const response = await fetch(`${BASE_URL}/api/v1/profiles`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ name })
  })
  
  if (!response.ok) {
    const error = await response.json()
    throw new Error(error.message || "Failed to create profile")
  }
  
  const data = await response.json()
  return data.data
}

export async function deleteProfile(id: string): Promise<void> {
  const response = await fetch(`${BASE_URL}/api/v1/profiles/${id}`, {
    method: "DELETE",
    headers: getHeaders()
  })
  
  if (!response.ok) {
    throw new Error("Failed to delete profile")
  }
}

export async function exportProfilesCsv(params: {
  gender?: string
  country_id?: string
  age_group?: string
  search?: string
}): Promise<string> {
  const searchParams = new URLSearchParams()
  if (params.gender) searchParams.set("gender", params.gender)
  if (params.country_id) searchParams.set("country_id", params.country_id)
  if (params.age_group) searchParams.set("age_group", params.age_group)
  if (params.search) searchParams.set("search", params.search)
  
  const response = await fetch(`${BASE_URL}/api/v1/profiles/export/csv?${searchParams}`, {
    headers: getHeaders()
  })
  
  if (!response.ok) {
    throw new Error("Failed to export profiles")
  }
  
  return response.text()
}