# 🚀 Railway.app Deployment Guide

Complete step-by-step guide to deploy the Team Task Manager to Railway.

## Prerequisites

- [GitHub Account](https://github.com) with repository created
- [Railway.app Account](https://railway.app) (free tier available)
- All code pushed to GitHub

## Part 1: Setup GitHub Repository

### Step 1: Initialize Git
```bash
cd Assignment

# Initialize git if not done
git init

# Add all files
git add .

# Initial commit
git commit -m "Initial commit: Team Task Manager full-stack app"
```

### Step 2: Push to GitHub
```bash
# Create new repo on GitHub.com (without README)

# Add remote origin
git remote add origin https://github.com/YOUR_USERNAME/team-task-manager.git

# Push to main branch
git branch -M main
git push -u origin main

# Verify: Check GitHub.com to see files uploaded
```

## Part 2: Deploy Backend to Railway

### Step 1: Create Railway Project
1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "GitHub Repo"
4. Authorize GitHub and select your repository
5. Click "Deploy"

### Step 2: Add PostgreSQL Database
1. In Railway project dashboard, click "Add Service"
2. Select "PostgreSQL"
3. Railway will automatically create the database and set DATABASE_URL

### Step 3: Configure Environment Variables
1. Go to "Variables" tab in Railway project
2. Add the following variables:
   ```
   NODE_ENV=production
   SESSION_SECRET=generate-random-key-here-min-32-chars
   FRONTEND_URL=https://taskmanager.up.railway.app (update after frontend deployed)
   ```

**Railway auto-provides:**
- `DATABASE_URL` (from PostgreSQL plugin)

### Step 4: Set Build and Start Commands
1. Go to "Settings" for backend service
2. Set **Root Directory**: `backend`
3. **Build Command**: Leave empty or `npm install`
4. **Start Command**: `npm start`
5. Deploy!

### Step 5: Initialize Database Schema
1. Click on PostgreSQL service
2. Go to "Connect" tab
3. Click "Open Database GUI" or use provided credentials
4. Create tables by running schema:
   ```sql
   -- Paste entire content of backend/db/schema.sql here
   ```

**Or use psql CLI:**
```bash
# Get connection URL from Railway
psql <DATABASE_URL> < backend/db/schema.sql
```

### Step 6: Get Backend URL
1. Go to backend service
2. Click "Connect"
3. Copy the "Public URL" (e.g., https://taskmanager-api-prod.up.railway.app)
4. Save this for frontend configuration

## Part 3: Deploy Frontend to Railway

### Step 1: Update Frontend Configuration
Edit `frontend/.env.production`:
```
REACT_APP_API_URL=https://taskmanager-api-prod.up.railway.app/api
```

Replace with your actual backend URL from Step 6 above.

### Step 2: Build Frontend
```bash
cd frontend

# Install dependencies
npm install

# Build production bundle
npm run build

# Build folder is ready for deployment
```

### Step 3: Create Railway Static Service
1. Go to existing Railway project
2. Click "Add Service"
3. Select "GitHub Repo"
4. Select the same repository
5. Railway should auto-detect it's a Node.js project

### Step 4: Configure Frontend Service
1. Click on the frontend service
2. Go to "Settings"
3. Set **Root Directory**: `frontend`
4. **Build Command**: `npm run build`
5. **Start Command**: Leave empty (Railway handles static serving)
6. Go to **Deploy** and set:
   - **Published Port**: 3000 or Railway auto-selects
   - **Deployment Status**: Set to root build output
7. In **Variables**, add:
   ```
   PUBLIC_URL=/
   ```

### Step 5: Deploy Frontend
Railway should auto-deploy when code is pushed. Check deployment logs for any errors.

### Step 6: Get Frontend URL
1. Go to frontend service
2. Click "Connect"
3. Copy the "Public URL" (e.g., https://taskmanager-prod.up.railway.app)

## Part 4: Update Backend FRONTEND_URL

1. Go back to backend service settings
2. Update `FRONTEND_URL` environment variable to the frontend URL from Step 6
3. Redeploy backend (trigger by pushing empty commit or click deploy)

```bash
git commit --allow-empty -m "Update FRONTEND_URL for CORS"
git push origin main
```

## Part 5: Verify Deployment

### Test 1: Check Backend Health
```bash
curl https://your-backend-url/api/health
# Should return: {"message":"Server is running"}
```

### Test 2: Visit Frontend
1. Open frontend URL in browser
2. Should see login page
3. Try to register new account
4. Should successfully create account and redirect to dashboard

### Test 3: Full End-to-End
1. Register account
2. Create project
3. Add task
4. Change status
5. Verify all data persists

### Test 4: Check Database Persistence
1. Logout and login again
2. Your projects and tasks should still exist
3. Data should be in PostgreSQL database

## 🐛 Troubleshooting Deployment

### Backend won't start
**Error in logs**: "ECONNREFUSED" on database
- **Solution**: Ensure DATABASE_URL is set and PostgreSQL service is running
- Check: Settings → Variables → DATABASE_URL exists

**Error**: "Cannot find module 'express'"
- **Solution**: Dependencies not installed
- Check: Build command includes `npm install` or is automatic

### Frontend showing blank page
**Error**: "API unreachable" or "404"
- **Solution**: REACT_APP_API_URL points to wrong backend
- Update `.env.production` with correct backend URL
- Rebuild: `npm run build`
- Push to redeploy

**Error**: "CORS error"
- **Solution**: Backend FRONTEND_URL doesn't match deployed frontend URL
- Update backend environment variable
- Redeploy backend

### Database errors on first deployment
**Error**: "relation does not exist"
- **Solution**: Schema not loaded
- Connect to PostgreSQL in Railway
- Run schema.sql manually in database GUI

**Error**: "authentication failed"
- **Solution**: Wrong credentials
- Check DATABASE_URL format
- Should be: `postgresql://user:password@host:port/dbname`

### Changes not deploying
- Push code to GitHub (main branch)
- Railway should auto-deploy within 2-3 minutes
- Check "Deployments" tab to see status
- If stuck, try: Push empty commit: `git commit --allow-empty -m "Trigger deploy"`

## 🔐 Production Configuration Checklist

- [ ] Backend SESSION_SECRET is long and random (32+ characters)
- [ ] Frontend .env.production has correct API URL
- [ ] Backend FRONTEND_URL matches deployed frontend URL
- [ ] PostgreSQL database has all tables created
- [ ] NODE_ENV=production on backend
- [ ] HTTPS is enabled (Railway handles this)
- [ ] CORS settings allow frontend domain
- [ ] No sensitive data in environment variables
- [ ] Database backups configured in Railway

## 📊 Monitoring & Maintenance

### View Logs
1. Select service in Railway
2. Go to "Logs" tab
3. View real-time application logs
4. Search for errors

### Monitor Performance
1. Go to "Metrics" tab
2. Check CPU, Memory, Network usage
3. Ensure within free tier limits

### Update Code
1. Make changes locally
2. Commit and push to GitHub
3. Railway auto-redeploys
4. Verify changes in live app

## 🔄 Database Backups

Railway provides automatic backups for PostgreSQL. To export data:

1. Go to PostgreSQL service
2. Click "Connect" → "Open Database GUI"
3. Use "Export" or "Backup" feature
4. Or use: `pg_dump <DATABASE_URL> > backup.sql`

## 🆘 Getting Help

### Railway Support
- Visit [railway.app docs](https://docs.railway.app)
- Check deployment logs for specific errors
- Use Railway Discord community

### Application Support
- Check `backend/` logs for API errors
- Check browser DevTools console for frontend errors
- Review `IMPLEMENTATION_SUMMARY.md` for API details

## 📝 Production Tips

1. **Monitor costs**: Free tier should handle demo/small usage
2. **Set alerts**: Railway can notify on deployment failures
3. **Regular tests**: Test registration, login, CRUD monthly
4. **Database size**: Check PostgreSQL storage usage
5. **SSL/TLS**: Already enabled by Railway

## 🎯 Deployment Summary

| Component | Platform | URL Pattern | Status |
|-----------|----------|-------------|--------|
| Backend API | Railway | https://[name]-api.up.railway.app | ✅ Deployed |
| Frontend | Railway | https://[name].up.railway.app | ✅ Deployed |
| Database | Railway | Included with project | ✅ Running |

---

**Notes**:
- Deployment time: 5-10 minutes per service
- Free tier limits: Usually sufficient for demo/testing
- Scaling: Easy to upgrade if needed
- Custom domain: Can be added through Railway settings

**Status**: Ready for live deployment ✅
