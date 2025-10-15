# Testing the Project List API

This document provides step-by-step instructions to test the new Project List API endpoint.

## Prerequisites

1. Backend server running on `http://localhost:5000`
2. Frontend server running on `http://localhost:3000`
3. At least one user account created
4. At least one project created in the system

## Test Cases

### Test Case 1: Fetch Project List (Authenticated User)

**Method:** GET  
**Endpoint:** `/api/projects/list`  
**Headers:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "_id": "65abc123def456789012345",
        "name": "E-Commerce Platform",
        "status": "active"
      },
      {
        "_id": "65abc123def456789012346",
        "name": "Mobile App Development",
        "status": "planning"
      }
    ]
  }
}
```

**cURL Command:**
```bash
curl -X GET http://localhost:5000/api/projects/list \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

---

### Test Case 2: Fetch Project List (Unauthenticated)

**Method:** GET  
**Endpoint:** `/api/projects/list`  
**Headers:**
```
Content-Type: application/json
```

**Expected Response (401 Unauthorized):**
```json
{
  "success": false,
  "message": "Access denied. No token provided."
}
```

**cURL Command:**
```bash
curl -X GET http://localhost:5000/api/projects/list \
  -H "Content-Type: application/json"
```

---

### Test Case 3: Create Task with Selected Project

**Method:** POST  
**Endpoint:** `/api/tasks`  
**Headers:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Implement User Authentication",
  "description": "Add JWT-based authentication to the application",
  "priority": "high",
  "status": "todo",
  "project": "65abc123def456789012345",
  "dueDate": "2025-11-01",
  "estimatedHours": 8,
  "tags": ["backend", "security"]
}
```

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "task": {
      "_id": "65abc123def456789012347",
      "title": "Implement User Authentication",
      "description": "Add JWT-based authentication to the application",
      "priority": "high",
      "status": "todo",
      "project": {
        "_id": "65abc123def456789012345",
        "name": "E-Commerce Platform",
        "status": "active"
      },
      "dueDate": "2025-11-01T00:00:00.000Z",
      "estimatedHours": 8,
      "tags": ["backend", "security"],
      "createdAt": "2025-10-15T10:30:00.000Z",
      "updatedAt": "2025-10-15T10:30:00.000Z"
    }
  }
}
```

**cURL Command:**
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Implement User Authentication",
    "description": "Add JWT-based authentication",
    "priority": "high",
    "status": "todo",
    "project": "YOUR_PROJECT_ID_HERE",
    "dueDate": "2025-11-01",
    "estimatedHours": 8,
    "tags": ["backend", "security"]
  }'
```

---

### Test Case 4: Verify Project Contains Task

**Method:** GET  
**Endpoint:** `/api/projects/:id`  
**Headers:**
```
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

**Expected Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "project": {
      "_id": "65abc123def456789012345",
      "name": "E-Commerce Platform",
      "description": "Building a comprehensive e-commerce solution",
      "status": "active",
      "tasks": [
        {
          "_id": "65abc123def456789012347",
          "title": "Implement User Authentication",
          "status": "todo",
          "priority": "high"
        }
      ]
    }
  }
}
```

**cURL Command:**
```bash
curl -X GET http://localhost:5000/api/projects/YOUR_PROJECT_ID_HERE \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json"
```

---

## Frontend Testing

### Manual UI Testing

1. **Login to the Application**
   - Navigate to `http://localhost:3000/auth/login`
   - Enter credentials and login

2. **Navigate to Dashboard**
   - Go to `http://localhost:3000/dashboard`
   - Click "New Task" button

3. **Verify Project Dropdown**
   - Check that the "Project" dropdown appears
   - Verify it loads quickly (should be < 100ms)
   - Confirm all accessible projects are listed
   - Check projects are sorted alphabetically

4. **Create a New Task**
   - Select a project from dropdown
   - Fill in task details:
     - Title: "Test Task"
     - Description: "Testing project selection"
     - Priority: "Medium"
     - Status: "To Do"
   - Click "Create Task"

5. **Verify Task Creation**
   - Check task appears in task list
   - Verify task shows correct project name
   - Click on task to view details
   - Confirm project is correctly linked

### Browser DevTools Testing

1. **Open Browser DevTools** (F12)
2. **Navigate to Network Tab**
3. **Open Create Task Modal**
4. **Check Network Request:**
   - Request: `GET /api/projects/list`
   - Status: `200 OK`
   - Response Time: Should be < 100ms
   - Response Size: Should be < 5KB for typical project count

5. **Inspect Response Data:**
   ```javascript
   // In Console tab:
   // The response should contain only _id, name, status
   {
     success: true,
     data: {
       projects: [
         { _id: "...", name: "...", status: "..." }
       ]
     }
   }
   ```

---

## Automated Testing (Optional)

### Using Postman

1. **Import Collection:**
   - Create new collection: "Project List API Tests"

2. **Add Environment Variables:**
   - `base_url`: `http://localhost:5000`
   - `token`: Your JWT token
   - `project_id`: A valid project ID

3. **Create Tests:**

**Test 1: Get Project List**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has success property", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});

pm.test("Projects array exists", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.projects).to.be.an('array');
});

pm.test("Projects have required fields only", function () {
    var jsonData = pm.response.json();
    var project = jsonData.data.projects[0];
    pm.expect(project).to.have.property('_id');
    pm.expect(project).to.have.property('name');
    pm.expect(project).to.have.property('status');
    // Should not have other fields like description, budget, etc.
    pm.expect(project).to.not.have.property('description');
});
```

---

## Performance Testing

### Response Time Test

**Objective:** Verify API responds within acceptable time limits

**Tool:** Apache Bench (ab)

```bash
# Install Apache Bench (if not installed)
# macOS: brew install httpd
# Linux: apt-get install apache2-utils

# Run performance test (100 requests, 10 concurrent)
ab -n 100 -c 10 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:5000/api/projects/list
```

**Expected Results:**
- Mean response time: < 100ms
- 95th percentile: < 150ms
- 99th percentile: < 200ms
- 0% failed requests

---

## Database Verification

### Using MongoDB Compass or mongosh

1. **Connect to Database:**
   ```bash
   mongosh mongodb://localhost:27017/mobiloitte_pms
   ```

2. **Verify Task Document:**
   ```javascript
   db.tasks.findOne({ title: "Test Task" })
   ```

   **Expected Output:**
   ```javascript
   {
     _id: ObjectId("65abc123def456789012347"),
     title: "Test Task",
     description: "Testing project selection",
     project: ObjectId("65abc123def456789012345"), // Should be ObjectId reference
     status: "todo",
     priority: "medium",
     // ... other fields
   }
   ```

3. **Verify Project has Task Reference:**
   ```javascript
   db.projects.findOne({ _id: ObjectId("65abc123def456789012345") })
   ```

   **Expected Output:**
   ```javascript
   {
     _id: ObjectId("65abc123def456789012345"),
     name: "E-Commerce Platform",
     tasks: [
       ObjectId("65abc123def456789012347") // Should include the new task
     ],
     // ... other fields
   }
   ```

---

## Common Issues and Solutions

### Issue 1: "Failed to fetch project list"

**Possible Causes:**
- Backend server not running
- Database connection error
- Network issues

**Solution:**
```bash
# Check backend server logs
# Verify MongoDB is running
mongosh --eval "db.adminCommand('ping')"

# Restart backend server
cd PMS-Backend
npm start
```

---

### Issue 2: Empty project list returned

**Possible Causes:**
- No projects in database
- All projects are archived
- User doesn't have access to any projects

**Solution:**
```javascript
// Create a test project in MongoDB
db.projects.insertOne({
  name: "Test Project",
  description: "For testing purposes",
  status: "active",
  priority: "medium",
  startDate: new Date(),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  projectManager: ObjectId("YOUR_USER_ID"),
  teamMembers: [],
  tasks: [],
  tags: ["test"],
  isArchived: false,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

---

### Issue 3: "Project is required" error when creating task

**Possible Causes:**
- Project ID not sent in request
- Invalid project ID format

**Solution:**
- Verify project dropdown has a selected value
- Check browser console for JavaScript errors
- Inspect network request payload

---

## Success Criteria

✅ API endpoint returns 200 status code  
✅ Response contains only _id, name, and status fields  
✅ Response time is < 100ms  
✅ Projects are sorted alphabetically  
✅ Only active (non-archived) projects are returned  
✅ Role-based filtering works correctly  
✅ Frontend dropdown populates correctly  
✅ Task creation with selected project works  
✅ Task document stores correct project ObjectId  
✅ Project document updates tasks array  

---

## Next Steps After Testing

1. **Monitor Production Performance:**
   - Track API response times
   - Monitor database query performance
   - Check error rates

2. **Gather User Feedback:**
   - Survey users about task creation experience
   - Identify any UI/UX improvements needed

3. **Consider Enhancements:**
   - Add search functionality to project dropdown
   - Implement project status filtering
   - Add recently used projects section

4. **Update Documentation:**
   - Add API endpoint to API documentation
   - Update user guide with task creation flow
   - Create video tutorial if needed
