# Insighta Labs+ Web Portal

React-based web portal for the Insighta Labs+ platform - Profile Intelligence System with authentication.

## System Architecture

### Overview
```
┌─────────────────────────────────────────────────────────────────┐
│                    Insighta Labs+ Web Portal                    │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    React Components                       │  │
│  │  • Login.tsx    • Profiles.tsx    • Dashboard.tsx         │  │
│  │  • Callback.tsx • Logout.tsx                             │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    API Layer (auth.ts)                   │  │
│  │  • getCredentials()  • loginDev()  • loginWithGithub()  │  │
│  │  • getProfiles()     • createProfile() • deleteProfile()│  │
│  │  • exportProfilesCsv()                                  │  │
│  └──────────────────────────────────────────────────────────┘  │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              HTTP Client (fetch + React Router)          │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                               ↓
                    ┌─────────────────────────┐
                    │  Insighta Labs+ Backend │
                    │   https://...8000...    │
                    └─────────────────────────┘
```

### Technology Stack
- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **HTTP**: Native fetch API
- **State**: React hooks (useState, useEffect)
- **Styling**: CSS modules/custom CSS

## Authentication Flow

### GitHub OAuth (PKCE)

```
1. User clicks "Login with GitHub"
         ↓
2. Frontend → GET {BASE_URL}/auth/login
         ↓
3. Backend generates state + code_verifier + code_challenge
         ↓
4. Backend returns: { authorization_url: "https://github.com/...?code_challenge=..." }
         ↓
5. Frontend redirects window.location to GitHub URL
         ↓
6. User authorizes on GitHub
         ↓
7. GitHub redirects to: {BACKEND}/auth/callback?code=XXX&state=YYY
         ↓
8. Backend:
   - Validates state
   - Exchanges code + code_verifier for GitHub token
   - Creates JWT tokens
   - Redirects to: {FRONTEND}/callback?access_token=...&refresh_token=...
         ↓
9. Frontend Callback.tsx:
   - Reads tokens from URL
   - Saves to localStorage via saveCredentials()
   - Redirects to /profiles
```

### Dev Login (PIN-based)

```
1. User enters username + PIN
2. Frontend → POST /auth/dev {code: "123456", username: "user"}
3. Backend returns: {access_token, refresh_token, user: {...}}
4. Frontend saves credentials to localStorage
5. Frontend redirects to /profiles
```

## Token Handling Approach

### Storage
Tokens are stored in browser's **localStorage**:
```javascript
// api/auth.ts
const CREDENTIALS_KEY = "insighta_credentials"

function saveCredentials(credentials: Credentials): void {
  localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials))
}

function getCredentials(): Credentials | null {
  const data = localStorage.getItem(CREDENTIALS_KEY)
  return data ? JSON.parse(data) : null
}
```

### Credentials Structure
```typescript
interface Credentials {
  access_token: string
  refresh_token: string
  username: string
  role: "admin" | "analyst"
}
```

### Token Usage in API Calls
```typescript
function getHeaders(): HeadersInit {
  const credentials = getCredentials()
  return {
    "Content-Type": "application/json",
    ...(credentials ? { Authorization: `Bearer ${credentials.access_token}` } : {})
  }
}
```

### Token Refresh
```typescript
async function refreshToken(): Promise<boolean> {
  const credentials = getCredentials()
  const response = await fetch(`${BASE_URL}/auth/refresh`, {
    method: "POST",
    body: JSON.stringify({ refresh_token: credentials.refresh_token })
  })
  if (response.ok) {
    const data = await response.json()
    credentials.access_token = data.access_token
    credentials.refresh_token = data.refresh_token
    saveCredentials(credentials)
    return true
  }
  return false
}
```

## Role-Based Access Control (Frontend)

### Protected Routes
The App component checks authentication before rendering protected pages:

```tsx
<Route path="/profiles" element={
  isAuthenticated ? <Profiles /> : <Navigate to="/login" />
} />

<Route path="/dashboard" element={
  isAuthenticated ? <Dashboard /> : <Navigate to="/login" />
} />
```

### UI Rendering by Role
```tsx
// Only admins can see create button and delete actions
{user.role === 'admin' && (
  <button onClick={showCreateModal}>+ New Profile</button>
)}
```

## Pages Overview

### Login Page (`/login`)
- GitHub OAuth login button
- Dev login form (username + PIN)
- Redirects to /profiles if already authenticated

### Profiles Page (`/profiles`)
- Profile listing with pagination
- Filters: gender, age group, country
- Search bar for name search
- Sort options: name, age, gender, created_at
- Admin: Create/Delete buttons
- Export CSV button

### Dashboard Page (`/dashboard`)
- Statistics cards: total profiles, male/female counts, average age
- Age group distribution chart
- Top countries table
- Export CSV button

### Callback Page (`/callback`)
- Reads token from URL query params
- Saves to localStorage
- Redirects to /profiles

### Logout Page (`/logout`)
- Clears credentials from localStorage
- Redirects to /login

## API Endpoints Used

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/auth/login` | GET | Get GitHub OAuth URL |
| `/auth/dev` | POST | Dev PIN login |
| `/auth/refresh` | POST | Refresh tokens |
| `/auth/logout` | POST | Logout |
| `/api/v1/profiles` | GET | List profiles |
| `/api/v1/profiles` | POST | Create profile (admin) |
| `/api/v1/profiles/{id}` | DELETE | Delete profile (admin) |
| `/api/v1/profiles/export/csv` | GET | Export CSV |

## Setup & Installation

### Requirements
- Node.js 18+
- npm

### Install Dependencies
```bash
cd insighta-web
npm install
```

### Development
```bash
# Start dev server (port 5174)
npm run dev

# Or with host for tunneling
npm run dev -- --host 0.0.0.0
```

### Build for Production
```bash
npm run build
```

### Environment Variables
| Variable | Default | Description |
|----------|---------|-------------|
| (none) | - | API URL configured in `src/api/auth.ts` |

## Code Structure

```
insighta-web/
├── src/
│   ├── api/
│   │   └── auth.ts          # API functions and token handling
│   ├── pages/
│   │   ├── Login.tsx        # Login page
│   │   ├── Callback.tsx     # OAuth callback handler
│   │   ├── Profiles.tsx     # Profile list and management
│   │   ├── Dashboard.tsx    # Statistics dashboard
│   │   └── Logout.tsx       # Logout handler
│   ├── App.tsx              # Main app with routing
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── vite.config.ts           # Vite configuration
└── package.json             # Dependencies
```

## Natural Language Search

The search functionality sends a query parameter to the backend:

```typescript
// Frontend sends search term
const params = new URLSearchParams({ search: "john" })

// Backend performs case-insensitive LIKE query
query = query.filter(func.lower(Profile.name).like(f"%{search.lower()}%"))
```

This allows partial matching - searching "john" finds "John", "Johnson", "John Doe", etc.

## Pagination

### Frontend Implementation
```typescript
// Load profiles with pagination
const loadProfiles = async () => {
  const params = new URLSearchParams({
    page: String(currentPage),
    limit: "10",
    // ... filters
  })
  const response = await fetch(`/api/v1/profiles?${params}`, headers)
  const data = await response.json()
  
  // Update state
  setProfiles(data.data)
  setTotalPages(data.pages)
}
```

### Backend Response Shape
```json
{
  "status": "success",
  "count": 10,
  "page": 1,
  "limit": 10,
  "total": 150,
  "pages": 15,
  "data": [...]
}
```

## Security Considerations

### Current Implementation
- Tokens stored in localStorage (vulnerable to XSS)
- Using URL tokens for OAuth callback (dev environment workaround)

### Production Recommendations
1. Use HTTP-only cookies instead of localStorage
2. Implement CSRF protection
3. Use secure cookies (HTTPS only)
4. Implement token rotation on refresh

### Dev Environment
- Dev tokens acceptable for testing
- Uses dev tunnel URLs (not production-ready)