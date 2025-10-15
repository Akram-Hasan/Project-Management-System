# Integration Testing Guide

## Project Management System - Integration Testing

This guide provides comprehensive testing instructions for the Mobiloitte Project Management System.

### Prerequisites

1. **Backend Server Running**
   ```bash
   cd PMS-Backend
   npm install
   npm run dev
   ```
   Server should be running on `http://localhost:5000`

2. **Frontend Server Running**
   ```bash
   cd PMS-Frontend
   npm install
   npm run dev
   ```
   Frontend should be running on `http://localhost:3000`

3. **MongoDB Database**
   - Ensure MongoDB is running
   - Database should be accessible at `mongodb://localhost:27017/mobiloitte_pms`

### Test Data Setup

#### 1. Create Test Users

Use the registration endpoint or create users directly in MongoDB:

```javascript
// Test users to create
const testUsers = [
  {
    name: "Admin User",
    email: "admin@mobiloitte.com",
    password: "password123",
    role: "admin",
    department: "management"
  },
  {
    name: "Project Manager",
    email: "pm@mobiloitte.com", 
    password: "password123",
    role: "project_manager",
    department: "development"
  },
  {
    name: "Team Lead",
    email: "lead@mobiloitte.com",
    password: "password123", 
    role: "team_lead",
    department: "development"
  },
  {
    name: "Developer",
    email: "dev@mobiloitte.com",
    password: "password123",
    role: "developer", 
    department: "development"
  },
  {
    name: "Designer",
    email: "designer@mobiloitte.com",
    password: "password123",
    role: "designer",
    department: "design"
  }
];
```

### Feature Testing Checklist

#### Authentication System ✅

**Test Cases:**
- [ ] User Registration
  - Navigate to `/auth/register`
  - Fill out registration form
  - Verify successful registration and redirect to dashboard
  - Check user appears in database

- [ ] User Login
  - Navigate to `/auth/login`
  - Enter valid credentials
  - Verify successful login and JWT token storage
  - Check redirect to dashboard

- [ ] Protected Routes
  - Try accessing `/dashboard` without login
  - Verify redirect to login page
  - Login and verify access granted

- [ ] Logout
  - Click logout button
  - Verify token removal and redirect to login

#### Dashboard ✅

**Test Cases:**
- [ ] Dashboard Loads
  - Login as admin user
  - Verify dashboard displays with statistics
  - Check all widgets load correctly

- [ ] Statistics Display
  - Verify project count
  - Verify task count  
  - Verify team member count
  - Verify team count

- [ ] Quick Actions
  - Test "Create Project" button
  - Test "View All Projects" link
  - Test "View All Tasks" link

#### Project Management ✅

**Test Cases:**
- [ ] Project Listing
  - Navigate to `/projects`
  - Verify projects display in grid
  - Test search functionality
  - Test filter functionality

- [ ] Create Project
  - Click "Create Project" button
  - Fill out project form
  - Assign team members
  - Verify project creation
  - Check project appears in listing

- [ ] Project Details
  - Click on project card
  - Verify project detail page loads
  - Check all tabs (Overview, Tasks, Team, Timeline, Files)
  - Test edit project functionality

- [ ] Project Filters
  - Test status filter
  - Test priority filter
  - Test department filter
  - Test project manager filter
  - Test clear filters

#### Task Management ✅

**Test Cases:**
- [ ] Task Listing (Kanban View)
  - Navigate to project details
  - Click "Tasks" tab
  - Verify Kanban board displays
  - Check all columns (To Do, In Progress, Review, Completed)

- [ ] Create Task
  - Click "Create Task" button
  - Fill out task form
  - Assign to team member
  - Set due date and priority
  - Verify task creation

- [ ] Drag and Drop
  - Drag task from "To Do" to "In Progress"
  - Verify task status updates
  - Test drag between all columns
  - Verify real-time updates

- [ ] Task Filters
  - Test priority filter
  - Test assignee filter
  - Test due date filter
  - Test search functionality

- [ ] Task Details
  - Click on task card
  - Verify task detail modal/page
  - Test edit task functionality
  - Test add comments
  - Test add subtasks

#### Team Management ✅

**Test Cases:**
- [ ] Team Listing
  - Navigate to `/teams`
  - Verify teams display in grid
  - Test search functionality
  - Check team statistics

- [ ] Create Team
  - Click "Create Team" button
  - Fill out team form
  - Select team lead
  - Add team members
  - Verify team creation

- [ ] Team Details
  - Click on team card
  - Verify team detail page loads
  - Check team member list
  - Test add/remove members

- [ ] Project Team Management
  - Navigate to project details
  - Click "Team" tab
  - Test add team member to project
  - Test remove team member from project
  - Verify team member statistics

#### User Management ✅

**Test Cases:**
- [ ] User Listing (Admin Only)
  - Login as admin
  - Navigate to `/users`
  - Verify user list displays
  - Test user search and filters

- [ ] User Profile
  - Click on user profile dropdown
  - Test profile update functionality
  - Test password change
  - Verify profile data persistence

#### Real-time Features ✅

**Test Cases:**
- [ ] Socket Connection
  - Verify socket connection indicator in header
  - Check connection status changes
  - Test reconnection on network issues

- [ ] Real-time Updates
  - Open project in two browser tabs
  - Make changes in one tab
  - Verify updates appear in other tab
  - Test task status updates
  - Test project updates

### API Testing

#### Backend API Endpoints

**Authentication Endpoints:**
```bash
# Register user
POST http://localhost:5000/api/auth/register
Content-Type: application/json
{
  "name": "Test User",
  "email": "test@example.com", 
  "password": "password123",
  "role": "developer",
  "department": "development"
}

# Login user
POST http://localhost:5000/api/auth/login
Content-Type: application/json
{
  "email": "test@example.com",
  "password": "password123"
}

# Get profile
GET http://localhost:5000/api/auth/me
Authorization: Bearer <token>
```

**Project Endpoints:**
```bash
# Get projects
GET http://localhost:5000/api/projects
Authorization: Bearer <token>

# Create project
POST http://localhost:5000/api/projects
Authorization: Bearer <token>
Content-Type: application/json
{
  "name": "Test Project",
  "description": "Test project description",
  "status": "planning",
  "priority": "medium",
  "startDate": "2024-01-01",
  "endDate": "2024-12-31",
  "budget": 50000,
  "clientName": "Test Client",
  "projectManager": "<user_id>",
  "teamMembers": ["<user_id1>", "<user_id2>"]
}

# Get project by ID
GET http://localhost:5000/api/projects/<project_id>
Authorization: Bearer <token>

# Update project
PUT http://localhost:5000/api/projects/<project_id>
Authorization: Bearer <token>
Content-Type: application/json
{
  "name": "Updated Project Name"
}

# Delete project
DELETE http://localhost:5000/api/projects/<project_id>
Authorization: Bearer <token>
```

**Task Endpoints:**
```bash
# Get tasks
GET http://localhost:5000/api/tasks?projectId=<project_id>
Authorization: Bearer <token>

# Create task
POST http://localhost:5000/api/tasks
Authorization: Bearer <token>
Content-Type: application/json
{
  "title": "Test Task",
  "description": "Test task description",
  "status": "todo",
  "priority": "medium",
  "dueDate": "2024-02-01",
  "estimatedHours": 8,
  "assignedTo": "<user_id>",
  "project": "<project_id>",
  "createdBy": "<user_id>"
}

# Update task
PUT http://localhost:5000/api/tasks/<task_id>
Authorization: Bearer <token>
Content-Type: application/json
{
  "status": "in_progress"
}
```

**Team Endpoints:**
```bash
# Get teams
GET http://localhost:5000/api/teams
Authorization: Bearer <token>

# Create team
POST http://localhost:5000/api/teams
Authorization: Bearer <token>
Content-Type: application/json
{
  "name": "Test Team",
  "description": "Test team description",
  "department": "development",
  "teamLead": "<user_id>",
  "members": ["<user_id1>", "<user_id2>"]
}
```

### Performance Testing

**Load Testing:**
- [ ] Test with 100+ projects
- [ ] Test with 1000+ tasks
- [ ] Test with 50+ team members
- [ ] Verify pagination works correctly
- [ ] Check response times under load

**Browser Compatibility:**
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)
- [ ] Mobile browsers

### Security Testing

**Authentication Security:**
- [ ] JWT token expiration
- [ ] Token refresh functionality
- [ ] Password hashing verification
- [ ] Role-based access control
- [ ] SQL injection prevention
- [ ] XSS protection

### Error Handling Testing

**Frontend Error Handling:**
- [ ] Network error handling
- [ ] API error responses
- [ ] Form validation errors
- [ ] Loading states
- [ ] Empty states

**Backend Error Handling:**
- [ ] Validation errors
- [ ] Authentication errors
- [ ] Authorization errors
- [ ] Database connection errors
- [ ] File upload errors

### Test Results Documentation

Create a test results document with:
- Test case execution status
- Bug reports with steps to reproduce
- Performance metrics
- Security findings
- Recommendations for improvements

### Automated Testing Setup

**Frontend Testing:**
```bash
cd PMS-Frontend
npm install --save-dev @testing-library/react @testing-library/jest-dom jest
```

**Backend Testing:**
```bash
cd PMS-Backend
npm install --save-dev jest supertest
```

### Continuous Integration

Set up CI/CD pipeline with:
- Automated test execution
- Code quality checks
- Security scanning
- Performance monitoring
- Deployment automation

---

## Quick Start Testing

1. **Start the system:**
   ```bash
   # Terminal 1 - Backend
   cd PMS-Backend && npm run dev
   
   # Terminal 2 - Frontend  
   cd PMS-Frontend && npm run dev
   ```

2. **Access the application:**
   - Open `http://localhost:3000`
   - Register a new user
   - Create a project
   - Add team members
   - Create tasks
   - Test drag-and-drop functionality

3. **Verify all features work:**
   - Authentication flow
   - Project CRUD operations
   - Task management with Kanban board
   - Team management
   - Real-time updates
   - Responsive design

This comprehensive testing approach ensures the Project Management System is robust, secure, and ready for production use.
