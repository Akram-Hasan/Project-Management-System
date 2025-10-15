# Project List API Implementation

## Overview
This document describes the implementation of a lightweight API endpoint to fetch only project names and IDs for use in the task creation form. This optimization reduces data transfer and improves performance when users only need to select a project.

## Problem Statement
When creating a new task, users need to select a project from a dropdown. Previously, the system fetched the entire project data (including team members, tasks, descriptions, etc.), which was inefficient since only the project name and ID were needed for the selection.

## Solution

### 1. Backend API Endpoint

**New Endpoint:** `GET /api/projects/list`

**Location:** `/PMS-Backend/routes/projects.js`

**Features:**
- Returns only essential fields: `_id`, `name`, and `status`
- Excludes archived projects (only active projects)
- Respects user permissions:
  - Admin and project managers can see all projects
  - Regular users can only see projects they're involved in (as project manager or team member)
- Sorted alphabetically by project name
- Lightweight response for faster loading

**Response Format:**
```json
{
  "success": true,
  "data": {
    "projects": [
      {
        "_id": "507f1f77bcf86cd799439011",
        "name": "Project Alpha",
        "status": "active"
      },
      {
        "_id": "507f1f77bcf86cd799439012",
        "name": "Project Beta",
        "status": "planning"
      }
    ]
  }
}
```

**Code Implementation:**
```javascript
// @route   GET /api/projects/list
// @desc    Get list of project names for selection (lightweight endpoint)
// @access  Private
router.get("/list", authenticateToken, async (req, res) => {
  try {
    // Build filter object
    const filter = { isArchived: false }; // Only active projects

    // Non-admin users can only see projects they're involved in
    if (!["admin", "project_manager"].includes(req.user.role)) {
      filter.$or = [
        { projectManager: req.user._id },
        { "teamMembers.user": req.user._id },
      ];
    }

    // Fetch only _id and name fields for lightweight response
    const projects = await Project.find(filter)
      .select("_id name status")
      .sort({ name: 1 }); // Sort alphabetically

    res.json({
      success: true,
      data: { projects },
    });
  } catch (error) {
    console.error("Get project list error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch project list",
    });
  }
});
```

### 2. Frontend API Integration

**Location:** `/PMS-Frontend/utils/api.js`

**New Method:** `getProjectsList()`

**Implementation:**
```javascript
export const projectsAPI = {
  getProjects: (params) => api.get("/projects", { params }),
  getProjectsList: () => api.get("/projects/list"), // New lightweight endpoint
  getProject: (id) => api.get(`/projects/${id}`),
  // ... other methods
};
```

**Exported in main API object:**
```javascript
const mainAPI = {
  // ... other methods
  getProjectsList: projectsAPI.getProjectsList,
  // ... other methods
};
```

### 3. Frontend Component Update

**Location:** `/PMS-Frontend/components/Projects/CreateTaskModal.js`

**Changes:**
- Updated React Query hook to use the new `getProjectsList()` method
- Changed query key from `["projects"]` to `["projectsList"]`

**Implementation:**
```javascript
// Fetch projects when project prop is null (for dashboard)
const { data: projectsData } = useQuery(
  ["projectsList"],
  () => api.getProjectsList(),
  {
    enabled: isOpen && !project,
    staleTime: 5 * 60 * 1000, // 5 minutes
  }
);
```

## Data Flow

### When Creating a Task:

1. **User opens Create Task Modal**
   - If on project detail page: Project is already selected (passed as prop)
   - If on dashboard: Project dropdown is shown

2. **Frontend fetches project list**
   - Calls `GET /api/projects/list`
   - React Query caches the response for 5 minutes

3. **User selects a project**
   - Only project ID and name are displayed
   - User fills in other task details

4. **User submits the form**
   - Task data includes the selected `project` ID
   - Backend validates the project exists and user has access
   - Task is created with `project` field referencing the Project document

5. **Backend stores the task**
   - `project` field in Task model stores the ObjectId reference
   - Project's `tasks` array is updated with the new task ID

## Database Schema

### Task Model
The `project` field in the Task schema already supports this functionality:

```javascript
project: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "Project",
  required: [true, "Project is required"],
}
```

### Project Model
The `tasks` array in the Project schema maintains the relationship:

```javascript
tasks: [
  {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
  },
]
```

## Benefits

1. **Performance Improvement**
   - Reduced payload size (only 3 fields vs entire project object)
   - Faster API response time
   - Lower bandwidth usage

2. **Better User Experience**
   - Quicker dropdown loading
   - Smoother form interaction
   - Less waiting time

3. **Scalability**
   - Works efficiently even with hundreds of projects
   - Reduces server load
   - Optimized database query (using `.select()`)

4. **Security**
   - Maintains existing permission checks
   - Only shows projects user has access to
   - Excludes archived projects

## Testing the API

### Using cURL:

```bash
# Get authentication token first
TOKEN="your-jwt-token"

# Fetch project list
curl -X GET http://localhost:5000/api/projects/list \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json"
```

### Expected Response:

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

## Integration Points

### 1. Task Creation from Dashboard
- Uses the new API endpoint
- Shows all accessible projects in dropdown
- Stores selected project ID with task

### 2. Task Creation from Project Detail Page
- Project is already selected (passed as prop)
- API endpoint not called in this scenario
- Project ID is automatically included

### 3. Task Display
- Tasks populate the `project` field with full project details when needed
- Uses `.populate()` method for detailed views

## Future Enhancements

1. **Add Search/Filter**
   - Add query parameter for searching project names
   - Filter by project status

2. **Include Additional Metadata**
   - Optionally include project manager name
   - Include active task count

3. **Caching Strategy**
   - Implement Redis caching for frequently accessed project lists
   - Invalidate cache when projects are created/updated

4. **Pagination Support**
   - Add pagination if project count becomes very large
   - Implement infinite scroll in dropdown

## Files Modified

1. `/PMS-Backend/routes/projects.js` - Added new `/list` endpoint
2. `/PMS-Frontend/utils/api.js` - Added `getProjectsList()` method
3. `/PMS-Frontend/components/Projects/CreateTaskModal.js` - Updated to use new API

## Conclusion

This implementation provides a lightweight, efficient way to fetch project names for task creation while maintaining security and performance. The solution is backward compatible and doesn't affect existing functionality.
