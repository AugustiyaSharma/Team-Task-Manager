# 🚀 Quick Start Guide - Team Task Manager

## Prerequisites
- Node.js v16+ installed
- PostgreSQL installed and running
- Git (for version control)

## Step-by-Step Setup (Local Development)

### 1. Setup PostgreSQL Database

**On Windows (if PostgreSQL is installed):**
```cmd
# Open Command Prompt/PowerShell

# Connect to PostgreSQL
psql -U postgres

# Inside psql:
CREATE DATABASE task_manager;
\q

# Run schema file
psql -U postgres -d task_manager -f backend/db/schema.sql
```

**On Mac/Linux:**
```bash
# Create database
createdb task_manager

# Run schema
psql task_manager < backend/db/schema.sql
```

### 2. Start Backend Server

```bash
cd backend

# Install dependencies (if not done)
npm install

# Start development server with auto-reload
npm run dev

# Server will start on http://localhost:5000
# You should see: "Server is running on port 5000"
```

### 3. Start Frontend (in new terminal)

```bash
cd frontend

# Install dependencies (if not done)
npm install

# Start React development server
npm start

# App will open at http://localhost:3000
```

## First Time Testing

### Test 1: Register Account
1. Go to http://localhost:3000/register
2. Create account with:
   - Email: `test@example.com`
   - Password: `password123`
3. Click Register → Should redirect to Dashboard

### Test 2: Create Project
1. Click "Projects" in navbar
2. Click "+ New Project"
3. Enter:
   - Project Name: "My First Project"
   - Description: "Testing the app"
4. Click Create → Should appear in projects list

### Test 3: Create Task
1. Click on project card "View" button
2. In Tasks tab, click "+ New Task"
3. Fill:
   - Title: "Test task"
   - Due Date: Pick a date
4. Click Create → Task appears in table

### Test 4: Change Task Status
1. Click the status dropdown (should say "To Do")
2. Select "In Progress"
3. Status should change immediately

### Test 5: Add Team Member
1. Go to project → Team tab
2. Click "+ Add Member"
3. Enter an email of another registered user
4. Click Add → Member appears in team list

## Troubleshooting

### Backend won't start
- **Error: "connect ECONNREFUSED"**
  - PostgreSQL is not running
  - Solution: Start PostgreSQL service
  
- **Error: "Authentication failed"**
  - Wrong database credentials in .env
  - Solution: Update DATABASE_URL in backend/.env
  
- **Error: "Port 5000 already in use"**
  - Another process using port 5000
  - Solution: Kill process or change PORT in .env

### Frontend won't start
- **Error: "Cannot find module"**
  - Missing dependencies
  - Solution: Run `npm install` again

- **Error: "API unreachable"**
  - Backend not running
  - Solution: Start backend first with `npm run dev`

### Database errors
- **Error: "relation does not exist"**
  - Schema not created
  - Solution: Run `psql task_manager < backend/db/schema.sql`

- **Error: "permission denied"**
  - PostgreSQL user doesn't have permissions
  - Solution: Recreate database or adjust .env credentials

## Development Commands

### Backend
```bash
cd backend

# Start with auto-reload
npm run dev

# Start normally
npm start

# Install new package
npm install <package-name>
```

### Frontend
```bash
cd frontend

# Start development server
npm start

# Build for production
npm run build

# Run tests
npm test
```

## File Locations

| File | Purpose |
|------|---------|
| `backend/.env` | Backend configuration (database, port, etc.) |
| `backend/db/schema.sql` | Database tables and schema |
| `backend/app.js` | Main Express app |
| `frontend/.env` | Frontend API URL configuration |
| `frontend/src/App.tsx` | Main React app with routing |

## Common Tasks

### Add a new API endpoint
1. Create route in `backend/routes/`
2. Add validation in `backend/middleware/validation.js`
3. Add to `backend/app.js` with `app.use('/api/...', routes)`

### Add a new frontend page
1. Create `.tsx` file in `frontend/src/pages/`
2. Add route in `frontend/src/App.tsx`
3. Add navigation link in `Navbar.tsx`

### Change database schema
1. Update `backend/db/schema.sql`
2. Recreate database: `DROP DATABASE task_manager; CREATE DATABASE task_manager;`
3. Run schema again: `psql task_manager < backend/db/schema.sql`

## Next Steps

Once everything works locally:
1. Push code to GitHub
2. Deploy to Railway (see README.md for detailed steps)
3. Test live application
4. Record demo video

## Tips

- Use Postman to test backend APIs directly
- Check browser DevTools console for frontend errors
- Check backend terminal for server errors
- Use `curl` command to test APIs without frontend
- Keep both servers (backend + frontend) running during development

---

**Happy coding!** 🎉
