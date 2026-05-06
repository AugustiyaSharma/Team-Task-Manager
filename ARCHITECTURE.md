# 🏗️ Architecture & System Design

Complete technical architecture overview of the Team Task Manager application.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER BROWSERS                             │
│              (Chrome, Firefox, Safari, Edge)                     │
└───────────────────────────┬─────────────────────────────────────┘
                            │ HTTP/HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    RAILWAY.APP PLATFORM                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌───────────────────────┐      ┌────────────────────────────┐  │
│  │   FRONTEND SERVICE    │      │   BACKEND SERVICE          │  │
│  │  (React App)          │      │  (Express.js)              │  │
│  │                       │      │                            │  │
│  │ • React Router        │      │ • REST API Endpoints       │  │
│  │ • TypeScript          │      │ • Authentication           │  │
│  │ • Tailwind CSS        │      │ • Database Queries         │  │
│  │ • Axios HTTP Client   │      │ • Session Management       │  │
│  │                       │      │ • Validation & Security    │  │
│  │ Port: 3000 (dev)      │      │ Port: 5000                 │  │
│  │ URL: /:id*.html       │      │                            │  │
│  └───────────────────────┘      └────────────────────────────┘  │
│         │                                      │                 │
│         └──────────────────────┬───────────────┘                 │
│                                ▼                                 │
│                  ┌──────────────────────────┐                    │
│                  │   PostgreSQL Database    │                    │
│                  │                          │                    │
│                  │ • users table            │                    │
│                  │ • projects table         │                    │
│                  │ • tasks table            │                    │
│                  │ • team_members table     │                    │
│                  │ • Indexes & Relations    │                    │
│                  └──────────────────────────┘                    │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

## Frontend Architecture

```
React App (Port 3000)
│
├── App.tsx (Main Router)
│   ├── Protected Route Wrapper
│   └── Auth Check Logic
│
├── Pages (5 main pages)
│   ├── LoginPage.tsx
│   ├── RegisterPage.tsx
│   ├── DashboardPage.tsx
│   ├── ProjectsPage.tsx
│   └── ProjectDetailPage.tsx
│
├── Components (Reusable)
│   └── Navbar.tsx
│
├── API Layer (api/client.ts)
│   ├── Axios instance
│   ├── Request interceptors
│   └── Response interceptors
│
├── API Services (api/index.ts)
│   ├── authAPI
│   ├── projectAPI
│   ├── taskAPI
│   ├── teamAPI
│   └── dashboardAPI
│
└── Styling
    ├── Tailwind CSS
    └── React Hot Toast
```

## Backend Architecture

```
Express Server (Port 5000)
│
├── Middleware Stack
│   ├── helmet() - Security headers
│   ├── cors() - CORS handling
│   ├── express.json() - Body parsing
│   ├── session() - Session management
│   └── Custom middleware
│       ├── checkAuth - Auth verification
│       ├── requireRole - Role checking
│       ├── validateRegister - Joi validation
│       ├── validateLogin
│       ├── validateProject
│       └── validateTask
│
├── Routes
│   ├── /api/auth
│   │   ├── POST /register
│   │   ├── POST /login
│   │   ├── POST /logout
│   │   └── GET /me
│   │
│   ├── /api/projects
│   │   ├── POST / - Create
│   │   ├── GET / - List
│   │   ├── GET /:id - Get one
│   │   ├── PUT /:id - Update
│   │   └── DELETE /:id - Delete
│   │
│   ├── /api/projects/:projectId/tasks
│   │   ├── POST / - Create
│   │   ├── GET / - List
│   │   ├── PUT /task/:id - Update
│   │   └── DELETE /task/:id - Delete
│   │
│   ├── /api/projects/:projectId/members
│   │   ├── POST / - Add
│   │   ├── GET / - List
│   │   ├── PUT /:userId - Update role
│   │   └── DELETE /:userId - Remove
│   │
│   └── /api/dashboard
│       └── GET / - Get stats
│
├── Config
│   ├── database.js - PostgreSQL pool
│   ├── .env - Environment variables
│   └── app.js - Express setup
│
└── Security Layer
    ├── bcryptjs - Password hashing
    ├── express-session - Session management
    ├── joi - Input validation
    └── helmet - Security headers
```

## Database Schema Relationships

```
┌──────────────────┐                ┌──────────────────┐
│     USERS        │                │    PROJECTS      │
├──────────────────┤                ├──────────────────┤
│ id (PK)          │                │ id (PK)          │
│ email (UNIQUE)   │────────┐       │ name             │
│ password_hash    │        │       │ description      │
│ first_name       │        └──────◄│ owner_id (FK)    │
│ last_name        │                │ created_at       │
│ role             │                │ updated_at       │
│ created_at       │                └──────────────────┘
│ updated_at       │                        │
└──────────────────┘                        │ 1:M
         │                                  │
         │ M:M (via team_members)           │
         │                                  ▼
         │                        ┌──────────────────┐
         │                        │      TASKS       │
         │                        ├──────────────────┤
         │                        │ id (PK)          │
         └────────┐               │ project_id (FK)  │
                  │               │ title            │
         ┌─────────────────────┐  │ description      │
         │   TEAM_MEMBERS      │  │ status           │
         ├─────────────────────┤  │ assignee_id (FK) │
         │ id (PK)             │  │ due_date         │
         │ project_id (FK)     │  │ created_at       │
         │ user_id (FK)────────┼─◄│ updated_at       │
         │ role                │  └──────────────────┘
         │ joined_at           │
         └─────────────────────┘

Legend:
PK = Primary Key
FK = Foreign Key
1:M = One to Many
M:M = Many to Many
```

## Authentication Flow

```
1. REGISTER
   ├─ User fills registration form
   ├─ Frontend validates locally
   ├─ POST /api/auth/register with email/password
   │
   ├─ Backend receives request
   ├─ Validates input with Joi schema
   ├─ Checks if email exists in DB
   ├─ Hashes password with bcryptjs (10 rounds)
   ├─ Inserts user into users table
   ├─ Creates session (express-session)
   ├─ Sets secure HTTP-only cookie
   │
   └─ Frontend: Redirects to /dashboard

2. LOGIN
   ├─ User fills login form
   ├─ POST /api/auth/login with email/password
   │
   ├─ Backend receives request
   ├─ Finds user by email
   ├─ Compares password with bcryptjs
   ├─ Creates session if valid
   ├─ Sets secure HTTP-only cookie
   │
   └─ Frontend: Redirects to /dashboard

3. AUTHENTICATED REQUEST
   ├─ Frontend sends request with cookie
   ├─ Browser automatically includes cookie
   │
   ├─ Backend receives request
   ├─ express-session middleware reads cookie
   ├─ Validates session exists
   ├─ Populates req.session.user
   ├─ checkAuth middleware verifies user
   │
   └─ Proceed with request or reject (401)

4. LOGOUT
   ├─ User clicks logout button
   ├─ POST /api/auth/logout
   │
   ├─ Backend destroys session
   ├─ Clears session cookie
   │
   └─ Frontend: Redirects to /login
```

## Data Flow: Create Task Example

```
Frontend (React)
     │
     ├─ User fills task form
     ├─ Validates locally
     │
     ├─ POST /api/projects/1/tasks
     │  {
     │    "title": "Design mockup",
     │    "description": "Create UI mockups",
     │    "due_date": "2026-05-20"
     │  }
     │
     └─────────────────────────────────────┐
                                           │
                                    Backend (Express)
                                           │
                                    ├─ Receive POST request
                                    ├─ checkAuth middleware
                                    │  └─ Verify session exists
                                    ├─ validateTask middleware
                                    │  └─ Validate input with Joi
                                    ├─ Authorization check
                                    │  └─ Verify user has access to project
                                    ├─ Database query
                                    │  └─ INSERT INTO tasks (...)
                                    ├─ Return created task
                                    │
     ┌──────────────────────────────────────┘
     │
     ├─ Response: 201 Created
     │  {
     │    "message": "Task created",
     │    "task": {
     │      "id": 1,
     │      "project_id": 1,
     │      "title": "Design mockup",
     │      ...
     │    }
     │  }
     │
     ├─ Show success toast
     ├─ Close modal
     ├─ Fetch updated task list
     ├─ Update UI with new task
     │
     └─ User sees task in table
```

## Request/Response Cycle

```
Timeline: HTTP Request from Frontend to Backend

Frontend                          Network              Backend
   │                                │                    │
   ├─ Create request object         │                    │
   │  (headers, body, cookies)      │                    │
   │                                │                    │
   ├─ Send via Axios                ├─ HTTP POST ────────┤
   │                                │ (1-2ms over LAN)   │
   │                                │                    │
   │                                │              ┌─ Express receives
   │                                │              │
   │                                │              ├─ Middleware pipeline
   │                                │              │  ├─ helmet()
   │                                │              │  ├─ cors()
   │                                │              │  ├─ body parser
   │                                │              │  ├─ session
   │                                │              │  ├─ checkAuth
   │                                │              │  └─ validateTask
   │                                │              │
   │                                │              ├─ Route handler
   │                                │              │  ├─ Authorization check
   │                                │              │  ├─ Database query
   │                                │              │  │  └─ INSERT/SELECT
   │                                │              │  └─ Build response
   │                                │              │
   │                                │ JSON ◄──────┤ Send response
   │                                │ (1-2ms)     │
   │                                │             │
   ├─ Receive response              │             │
   │                                │             │
   ├─ Response interceptor          │             │
   │  ├─ Check status               │             │
   │  ├─ Handle errors              │             │
   │  └─ Return data                │             │
   │                                │             │
   ├─ Render UI                     │             │
   │  ├─ Update state               │             │
   │  ├─ Re-render component        │             │
   │  └─ Show result                │             │
   │                                │             │
   └─ User sees change              │             │

Total Round Trip: ~5-10ms (local network)
                  ~50-200ms (internet)
```

## Error Handling Flow

```
Frontend Request
     │
     ├─ Axios sends request
     │
     ▼
Backend Processing
     │
     ├─ Error occurs
     │  ├─ Validation error (400)
     │  ├─ Auth error (401)
     │  ├─ Permission error (403)
     │  ├─ Not found error (404)
     │  └─ Server error (500)
     │
     ├─ Error middleware catches
     │  └─ errorHandler middleware
     │
     ├─ Returns JSON response
     │  {
     │    "error": "Error message",
     │    "status": 400
     │  }
     │
     ▼
Frontend Response
     │
     ├─ Response interceptor
     │  ├─ Checks status code
     │  ├─ If 401: Redirect to login
     │  └─ Return error
     │
     ├─ Catch error in component
     │  ├─ Extract error message
     │  └─ Show toast notification
     │
     └─ User sees error message
```

## Session Management

```
Session Lifecycle:

1. CREATION (Login)
   ├─ User provides credentials
   ├─ Backend validates
   ├─ express-session creates session
   │  └─ Session ID: random 32-char string
   ├─ Session stored in memory (dev) or Redis (prod)
   ├─ Set-Cookie header sent
   │  └─ Cookie name: connect.sid
   │  └─ Value: session ID
   │  └─ HttpOnly: true (prevent JS access)
   │  └─ Secure: true (HTTPS only in prod)
   │  └─ MaxAge: 7 days
   │
   └─ Browser stores cookie

2. PERSISTENCE
   ├─ Every request includes cookie
   ├─ Backend finds matching session
   ├─ Populates req.session with user data
   ├─ Session remains active while used
   ├─ Idle timeout: 24 hours
   │
   └─ User stays logged in

3. DESTRUCTION (Logout)
   ├─ User clicks logout
   ├─ req.session.destroy() called
   ├─ Session deleted from store
   ├─ res.clearCookie('connect.sid')
   ├─ Cookie removed from browser
   │
   └─ User logged out

4. EXPIRATION
   ├─ No activity for 7 days
   ├─ Session cookie maxAge expires
   ├─ Browser auto-deletes cookie
   ├─ Next request has no session
   ├─ Backend redirects to login
   │
   └─ User must log in again
```

## Security Layers

```
Request Journey Through Security

Frontend
   │
   ▼
Network (HTTPS/SSL)
   │
   ├─ Encrypted transmission
   ├─ Certificate validation
   └─ No eavesdropping
   │
   ▼
Backend Entry
   │
   ├─ Helmet middleware
   │  ├─ Content-Security-Policy
   │  ├─ X-Frame-Options
   │  ├─ X-Content-Type-Options
   │  └─ Other security headers
   │
   ├─ CORS middleware
   │  ├─ Only allows frontend domain
   │  ├─ Blocks cross-origin requests
   │  └─ Validates origin header
   │
   ▼
Session & Auth
   │
   ├─ Session middleware
   │  └─ Validates session cookie
   │
   ├─ checkAuth middleware
   │  └─ Ensures user is logged in
   │
   ├─ Authorization checks
   │  └─ Owner-only operations
   │
   ▼
Input Validation
   │
   ├─ Joi schemas
   │  ├─ Type checking
   │  ├─ Required fields
   │  └─ String patterns
   │
   ├─ Parameterized queries
   │  └─ SQL injection prevention
   │
   ▼
Database
   │
   ├─ Foreign key constraints
   ├─ Unique constraints
   ├─ Type validation
   │
   └─ Data stored securely
```

## Performance Optimization

```
Frontend Optimizations
├─ Code Splitting
│  └─ Route-based lazy loading
├─ Image Optimization
│  └─ No large images (only CSS)
├─ Caching
│  └─ Browser cache for static assets
├─ Bundling
│  └─ Webpack minification
└─ State Management
   └─ React hooks for efficient re-renders

Backend Optimizations
├─ Database Indexes
│  ├─ owner_id
│  ├─ project_id
│  ├─ assignee_id
│  └─ Faster queries
├─ Query Optimization
│  ├─ Selective fields
│  ├─ Join operations
│  └─ Limit results
├─ Connection Pooling
│  ├─ Reuse connections
│  └─ Faster DB access
├─ Caching
│  └─ Session caching
└─ Compression
   └─ gzip response compression

Deployment Optimization
├─ CDN (Railway)
├─ Geographic distribution
├─ Auto-scaling
├─ Load balancing
└─ Database replication
```

## Scalability Considerations

```
Current Architecture (Single Server)
├─ Frontend: 1 static server
├─ Backend: 1 Express instance
├─ Database: 1 PostgreSQL instance
└─ Suitable for: 100-1000 users

To Scale to 10K+ Users:
├─ Load Balancers
│  ├─ Distribute traffic
│  └─ Multiple Express instances
├─ Database Clustering
│  ├─ Read replicas
│  ├─ Write leader
│  └─ Sharding if needed
├─ Caching Layer (Redis)
│  ├─ Session store
│  ├─ Query cache
│  └─ Rate limiting
├─ Message Queue (RabbitMQ)
│  ├─ Background jobs
│  ├─ Email notifications
│  └─ Async operations
└─ CDN for Frontend
   ├─ Global distribution
   ├─ Edge caching
   └─ Faster delivery
```

---

**Architecture Version**: 1.0
**Last Updated**: May 6, 2026
**Status**: Production Ready ✅
