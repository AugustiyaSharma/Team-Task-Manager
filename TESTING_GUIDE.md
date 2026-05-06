# 🧪 Testing Guide - Team Task Manager

Complete manual testing procedures for all features.

## Prerequisites for Testing

- Backend running: `npm run dev` (port 5000)
- Frontend running: `npm start` (port 3000)
- PostgreSQL database created and schema loaded
- Fresh database (or delete all records for clean testing)

## Test Scenarios

### Phase 1: Authentication Tests

#### Test 1.1: User Registration
```
Steps:
1. Navigate to http://localhost:3000/register
2. Fill form:
   - First Name: John
   - Last Name: Doe
   - Email: john@example.com
   - Password: password123
   - Confirm Password: password123
3. Click "Register"

Expected:
- ✅ Page redirects to dashboard
- ✅ Toast shows "Registration successful"
- ✅ Navbar displays "John Doe" and "john@example.com"
```

#### Test 1.2: Duplicate Email Prevention
```
Steps:
1. Try registering with same email again: john@example.com
2. Enter different password

Expected:
- ✅ Error toast: "Email already registered"
- ✅ Page stays on register form
```

#### Test 1.3: Password Validation
```
Steps:
1. Try registering with password < 6 characters
2. Try registering with mismatched confirm password

Expected:
- ✅ Error message shown
- ✅ Registration not submitted
```

#### Test 1.4: Login
```
Steps:
1. Logout (if logged in) from navbar
2. Go to http://localhost:3000/login
3. Enter:
   - Email: john@example.com
   - Password: password123
4. Click "Login"

Expected:
- ✅ Page redirects to dashboard
- ✅ User name appears in navbar
- ✅ Session cookie set (check DevTools → Application → Cookies)
```

#### Test 1.5: Invalid Credentials
```
Steps:
1. Go to login page
2. Enter wrong password or non-existent email
3. Click "Login"

Expected:
- ✅ Error toast: "Invalid email or password"
- ✅ Page stays on login form
```

#### Test 1.6: Session Persistence
```
Steps:
1. Login with john@example.com
2. Refresh page (F5)

Expected:
- ✅ Still on dashboard
- ✅ User info still displayed
- ✅ Session cookie persists
```

#### Test 1.7: Logout
```
Steps:
1. Click "Logout" button in navbar
2. Try going back to /dashboard

Expected:
- ✅ Redirected to login page
- ✅ Toast: "Logged out successfully"
- ✅ Session cookie deleted
```

---

### Phase 2: Project Management Tests

#### Test 2.1: Create Project
```
Steps:
1. Click "Projects" in navbar
2. Click "+ New Project" button
3. Fill form:
   - Project Name: My Test Project
   - Description: Testing project features
4. Click "Create"

Expected:
- ✅ Modal closes
- ✅ Toast: "Project created successfully"
- ✅ Project appears in grid
- ✅ Shows creation date
```

#### Test 2.2: Project Details Display
```
Steps:
1. Look at created project card

Expected:
- ✅ Project name visible
- ✅ Description visible
- ✅ Creation date shown
- ✅ "View" and "Delete" buttons present
```

#### Test 2.3: View Project
```
Steps:
1. Click "View" button on project card
2. Look at project detail page

Expected:
- ✅ Project name displayed as heading
- ✅ Description shown
- ✅ "Back to Projects" link visible
- ✅ Two tabs: "Tasks" and "Team Members"
- ✅ "New Task" button visible (Tasks tab)
- ✅ "Add Member" button visible (Team tab)
```

#### Test 2.4: Multiple Projects
```
Steps:
1. Create 3-5 different projects
2. Verify all appear in projects list

Expected:
- ✅ All projects display in grid
- ✅ Each has unique name and creation date
```

#### Test 2.5: Delete Project
```
Steps:
1. Click "Delete" button on any project card
2. Confirm deletion in alert

Expected:
- ✅ Confirmation dialog appears
- ✅ Project removed from list
- ✅ Toast: "Project deleted"
```

---

### Phase 3: Task Management Tests

#### Test 3.1: Create Task
```
Steps:
1. Click "View" on a project
2. In Tasks tab, click "+ New Task"
3. Fill form:
   - Title: Design mockup
   - Description: Create UI mockups for homepage
   - Due Date: 2026-05-20
4. Click "Create"

Expected:
- ✅ Modal closes
- ✅ Toast: "Task created!"
- ✅ Task appears in table
- ✅ Status shows "To Do"
```

#### Test 3.2: Task Display
```
Steps:
1. Look at task in table

Expected:
- ✅ Title displayed correctly
- ✅ Assignee shows "Unassigned"
- ✅ Status dropdown shows "To Do"
- ✅ Due date shows correctly formatted
- ✅ Delete button visible
```

#### Test 3.3: Update Task Status
```
Steps:
1. Click status dropdown on task (shows "To Do")
2. Select "In Progress"

Expected:
- ✅ Dropdown closes
- ✅ Status updates immediately
- ✅ Toast: "Task updated!"
- ✅ After refresh, status persists
```

#### Test 3.4: All Status Transitions
```
Steps:
1. Change task status: To Do → In Progress → Done
2. Verify each change works

Expected:
- ✅ All three statuses work
- ✅ Status updates immediately
- ✅ Changes persist after refresh
```

#### Test 3.5: Create Multiple Tasks
```
Steps:
1. Create 5-10 tasks in same project
2. Verify all appear in table

Expected:
- ✅ All tasks visible in table
- ✅ Each with unique title
- ✅ Each can change status independently
```

#### Test 3.6: Delete Task
```
Steps:
1. Click "Delete" on any task
2. Confirm deletion

Expected:
- ✅ Confirmation dialog shown
- ✅ Task removed from table
- ✅ Toast: "Task deleted"
```

#### Test 3.7: Task Validation
```
Steps:
1. Try creating task without title
2. Click "Create"

Expected:
- ✅ Error toast: "Task title is required"
- ✅ Task not created
- ✅ Modal stays open
```

---

### Phase 4: Team Management Tests

#### Test 4.1: Add Team Member
```
Steps:
1. Register a second account:
   - Email: jane@example.com
   - Password: password123
2. Login back as john@example.com
3. Go to project → Team tab
4. Click "+ Add Member"
5. Enter: jane@example.com
6. Click "Add"

Expected:
- ✅ Modal closes
- ✅ Toast: "Team member added!"
- ✅ Jane appears in team members list
- ✅ Role shows "member"
```

#### Test 4.2: Multiple Team Members
```
Steps:
1. Register 2-3 more accounts
2. Add them all as team members

Expected:
- ✅ All members visible in team list
- ✅ Each shows email and role
```

#### Test 4.3: Remove Team Member
```
Steps:
1. Click "Remove" button on team member card
2. Confirm removal

Expected:
- ✅ Confirmation dialog
- ✅ Member removed from list
- ✅ Toast: "Team member removed"
```

#### Test 4.4: Add Non-Existent User
```
Steps:
1. Try adding: nonexistent@example.com
2. Click "Add"

Expected:
- ✅ Error toast: "User not found"
- ✅ Member not added
```

#### Test 4.5: Add Duplicate Member
```
Steps:
1. Try adding same member twice
2. Click "Add"

Expected:
- ✅ Error toast: "User already a member"
- ✅ Modal stays open
```

---

### Phase 5: Dashboard Tests

#### Test 5.1: Dashboard Statistics
```
Steps:
1. Click "Dashboard" in navbar
2. Look at stat cards

Expected:
- ✅ "Total Tasks" shows correct count
- ✅ "To Do" shows tasks with that status
- ✅ "In Progress" shows correct count
- ✅ "Done" shows completed tasks
- ✅ "Overdue" shows tasks past due date
```

#### Test 5.2: Recent Tasks Table
```
Steps:
1. Look at "Recent Tasks" table
2. Verify data matches dashboard

Expected:
- ✅ All recent tasks displayed
- ✅ Project names correct
- ✅ Status badges color-coded
- ✅ Due dates formatted correctly
```

#### Test 5.3: Status Filtering
```
Steps:
1. Click "To Do" filter button
2. Verify table shows only "To Do" tasks
3. Click "In Progress"
4. Click "Done"
5. Click "All"

Expected:
- ✅ All filter buttons work
- ✅ Table updates on each click
- ✅ Correct tasks shown for each filter
- ✅ "All" shows everything
```

#### Test 5.4: Overdue Detection
```
Steps:
1. Create task with due date: 2026-01-01 (past date)
2. Leave status as "To Do"
3. Go to dashboard
4. Check "Overdue" count

Expected:
- ✅ Overdue count increases
- ✅ Task shows in recent tasks with past due date
```

---

### Phase 6: Integration Tests

#### Test 6.1: Cross-User Access
```
Steps:
1. Login as john@example.com
2. Create project "Project A"
3. Logout
4. Login as jane@example.com
5. Try to access Project A via URL: /projects/1

Expected:
- ✅ Access denied (not in team)
- ✅ Redirected or error shown
- ✅ Project A not visible in projects list
```

#### Test 6.2: Team Member Access
```
Steps:
1. John creates project and adds Jane
2. Logout John, login Jane
3. Go to projects

Expected:
- ✅ Jane can see project in list
- ✅ Jane can view and modify tasks
- ✅ Jane cannot delete project (owner only)
```

#### Test 6.3: Full Workflow
```
Steps:
1. Register account
2. Create project "Website Redesign"
3. Create 5 tasks:
   - Design mockup (due 2026-05-15)
   - Frontend dev (due 2026-05-25)
   - Backend API (due 2026-05-30)
   - Testing (due 2026-06-05)
   - Deploy (due 2026-06-10)
4. Add team member
5. Assign some tasks
6. Update task statuses
7. View dashboard
8. Verify statistics

Expected:
- ✅ All data persists
- ✅ Dashboard shows accurate stats
- ✅ All status transitions work
- ✅ Assigned tasks visible to assignees
```

---

### Phase 7: Performance Tests

#### Test 7.1: Many Tasks
```
Steps:
1. Create 20+ tasks in one project
2. Open project detail page
3. Observe loading time and responsiveness

Expected:
- ✅ Page loads quickly (< 2 seconds)
- ✅ Table scrolls smoothly
- ✅ Status changes are responsive
```

#### Test 7.2: Many Projects
```
Steps:
1. Create 15+ projects
2. Go to projects list
3. Scroll through grid

Expected:
- ✅ Grid renders quickly
- ✅ No lag or stuttering
- ✅ All projects visible
```

---

### Phase 8: Responsive Design Tests

#### Test 8.1: Mobile View
```
Steps:
1. Open DevTools (F12)
2. Set to iPhone 12 view (375px width)
3. Test all pages:
   - Login
   - Dashboard
   - Projects
   - Project Detail

Expected:
- ✅ All elements fit on screen
- ✅ Text readable
- ✅ Buttons clickable
- ✅ No horizontal scrolling
- ✅ Forms aligned properly
```

#### Test 8.2: Tablet View
```
Steps:
1. Set to iPad view (768px width)
2. Test all pages

Expected:
- ✅ 2-column layout on tablets
- ✅ Everything readable
- ✅ Navigation works
```

#### Test 8.3: Desktop View
```
Steps:
1. Set to desktop (1920px width)
2. Verify layout utilizes space

Expected:
- ✅ 3+ columns in grids
- ✅ Balanced spacing
- ✅ Professional appearance
```

---

### Phase 9: Error Handling Tests

#### Test 9.1: Invalid Routes
```
Steps:
1. Go to http://localhost:3000/invalid-page
2. Try http://localhost:3000/projects/9999

Expected:
- ✅ Appropriate error or redirect
- ✅ No console errors
```

#### Test 9.2: Network Error
```
Steps:
1. Stop backend server (npm run dev stops)
2. Try any action in frontend
3. Restart backend

Expected:
- ✅ Error notification shown
- ✅ Graceful error handling
- ✅ Works again after backend restarts
```

#### Test 9.3: Empty States
```
Steps:
1. Fresh user with no projects
2. Fresh project with no tasks
3. Fresh project with no team members

Expected:
- ✅ "No projects yet" message
- ✅ "No tasks yet" message
- ✅ "No team members" message
- ✅ CTA buttons to create items
```

---

### Phase 10: Browser Compatibility

#### Test 10.1: Chrome
- [ ] All features work
- [ ] No console errors
- [ ] Responsive design works

#### Test 10.2: Firefox
- [ ] All features work
- [ ] No console errors
- [ ] Responsive design works

#### Test 10.3: Safari
- [ ] All features work
- [ ] No console errors
- [ ] Responsive design works

#### Test 10.4: Edge
- [ ] All features work
- [ ] No console errors
- [ ] Responsive design works

---

## 🐛 Issue Tracking Template

If you find issues during testing:

```
Title: [Bug/Feature] Brief description

Steps to Reproduce:
1. 
2. 
3. 

Expected Result:
- 

Actual Result:
- 

Environment:
- Browser: 
- OS: 
- Backend: Running
- Frontend: Running

Screenshots/Logs:
- 
```

---

## ✅ Final Testing Checklist

- [ ] All 7 authentication tests pass
- [ ] All 7 project management tests pass
- [ ] All 7 task management tests pass
- [ ] All 5 team management tests pass
- [ ] All 4 dashboard tests pass
- [ ] All 3 integration tests pass
- [ ] All 2 performance tests pass
- [ ] All 3 responsive design tests pass
- [ ] All 3 error handling tests pass
- [ ] All 4 browser compatibility tests pass
- [ ] No console errors
- [ ] No network errors
- [ ] All data persists across sessions
- [ ] Logout/Login flow works
- [ ] Ready for production deployment

---

**Total Test Cases**: 60+
**Expected Duration**: 1-2 hours
**Status**: Ready for testing ✅

When all tests pass, application is ready for:
1. Code review
2. Demo recording
3. Deployment to Railway
4. Final submission
