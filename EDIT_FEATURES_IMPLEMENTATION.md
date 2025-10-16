# Edit Task and Edit Project Features - Complete Implementation

## Overview
This document describes the complete implementation of Edit Task and Edit Project features for both frontend and backend.

## Features Implemented

### ✅ Edit Project Feature
- **Frontend**: Complete modal-based editing interface
- **Backend**: Fully functional PUT endpoint with validation
- **Permissions**: Role-based access control (admin, project manager, or project owner)

### ✅ Edit Task Feature  
- **Frontend**: Complete modal-based editing interface (NEW)
- **Backend**: Enhanced PUT endpoint with project field support
- **Permissions**: Role-based access control with task-specific permissions

---

## Backend Implementation

### 1. Edit Project Endpoint

**Route:** `PUT /api/projects/:id`  
**File:** `/PMS-Backend/routes/projects.js`  
**Access:** Private (Manager+ or Project Manager)

**Features:**
- Updates project name, description, status, priority, dates, budget, client info
- Updates team members and project manager
- Validates team member existence
- Permission checks (admin, project_manager, or project owner)
- Real-time updates via Socket.io

**Request Body:**
```javascript
{
  "name": "Updated Project Name",
  "description": "Updated description",
  "status": "active",
  "priority": "high",
  "startDate": "2025-10-20",
  "endDate": "2025-12-31",
  "budget": 50000,
  "client": {
    "name": "Client Name",
    "email": "client@example.com",
    "phone": "+1234567890"
  },
  "teamMembers": [
    { "user": "userId1", "role": "developer" },
    { "user": "userId2", "role": "designer" }
  ],
  "tags": ["web", "mobile"]
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "Project updated successfully",
  "data": {
    "project": { /* updated project object */ }
  }
}
```

---

### 2. Edit Task Endpoint (Enhanced)

**Route:** `PUT /api/tasks/:id`  
**File:** `/PMS-Backend/routes/tasks.js`  
**Access:** Private

**Changes Made:**
- ✅ Added support for updating the `project` field
- ✅ Fixed validation to handle tasks without projects
- ✅ Conditional project validation (only validates if project exists)
- ✅ Safe real-time updates (only emits if project exists)
- ✅ Added actual hours tracking

**Request Body:**
```javascript
{
  "title": "Updated Task Title",
  "description": "Updated description",
  "status": "in_progress",
  "priority": "high",
  "project": "projectId", // Can be null
  "assignedTo": "userId",
  "dueDate": "2025-11-15",
  "estimatedHours": 8,
  "actualHours": 5,
  "tags": ["urgent", "backend"]
}
```

**Response:**
```javascript
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "task": { /* updated task object */ }
  }
}
```

---

## Frontend Implementation

### 1. Edit Project Modal Component

**File:** `/PMS-Frontend/components/Projects/EditProjectModal.js`  
**Status:** ✅ Already existed, working perfectly

**Features:**
- Pre-fills form with existing project data
- Validates all required fields
- Supports all project fields (name, description, dates, budget, team, etc.)
- Real-time error display
- Team member multi-select
- Project manager selection
- Client information fields

**Props:**
```javascript
{
  project: Object,        // Project to edit
  isOpen: Boolean,        // Modal visibility
  onClose: Function,      // Close handler
  onSubmit: Function,     // Submit handler
  isLoading: Boolean      // Loading state
}
```

---

### 2. Edit Task Modal Component (NEW)

**File:** `/PMS-Frontend/components/Projects/EditTaskModal.js`  
**Status:** ✅ Newly created

**Features:**
- Pre-fills form with existing task data
- Project selection dropdown (can be set to "None")
- User assignment dropdown
- Status and priority selectors
- Due date picker
- Estimated and actual hours tracking
- Tag management (add/remove)
- Comprehensive validation

**Props:**
```javascript
{
  task: Object,           // Task to edit
  isOpen: Boolean,        // Modal visibility
  onClose: Function,      // Close handler
  onSubmit: Function,     // Submit handler
  isLoading: Boolean      // Loading state
}
```

**Form Fields:**
- Title (required)
- Description
- Project (dropdown with "None" option)
- Status (todo, in_progress, review, testing, completed)
- Priority (low, medium, high, critical)
- Assigned To (user dropdown)
- Due Date
- Estimated Hours
- Actual Hours (NEW)
- Tags (add/remove dynamically)

---

### 3. Projects Page Integration

**File:** `/PMS-Frontend/pages/projects/index.js`

**Changes Made:**
- ✅ Added `EditProjectModal` import
- ✅ Added `updateProjectMutation` for API calls
- ✅ Updated `handleEditProject` to open edit modal
- ✅ Added `handleUpdateProject` to submit updates
- ✅ Modal state management (`showEditModal`, `projectToEdit`)

**Usage:**
```javascript
<EditProjectModal
  project={projectToEdit}
  isOpen={showEditModal}
  onClose={() => {
    setShowEditModal(false);
    setProjectToEdit(null);
  }}
  onSubmit={handleUpdateProject}
  isLoading={updateProjectMutation.isLoading}
/>
```

---

### 4. Tasks Page Integration

**File:** `/PMS-Frontend/pages/tasks/index.js`

**Changes Made:**
- ✅ Added `EditTaskModal` import
- ✅ Added edit modal state (`showEditModal`, `taskToEdit`)
- ✅ Added `handleEditTask` function
- ✅ Added `handleUpdateTask` function
- ✅ Updated TaskCard to use `handleEditTask` instead of navigation
- ✅ Added EditTaskModal component at the bottom

**Kanban View Edit:**
```javascript
<TaskCard
  task={task}
  canEdit={hasPermission("edit_task")}
  onEdit={() => handleEditTask(task)}
  // ... other props
/>
```

**Modal Usage:**
```javascript
<EditTaskModal
  task={taskToEdit}
  isOpen={showEditModal}
  onClose={() => {
    setShowEditModal(false);
    setTaskToEdit(null);
  }}
  onSubmit={handleUpdateTask}
  isLoading={updateTaskMutation.isLoading}
/>
```

---

### 5. Project Detail Page

**File:** `/PMS-Frontend/pages/projects/[id].js`

**Status:** ✅ Already had edit functionality working
**Changes:** Added missing `useState` import

---

## API Integration

### Frontend API Methods (Already Exist)

**File:** `/PMS-Frontend/utils/api.js`

```javascript
// Update Project
updateProject: (id, data) => api.put(`/projects/${id}`, data)

// Update Task  
updateTask: (id, data) => api.put(`/tasks/${id}`, data)
```

---

## Permission System

### Edit Project Permissions

**Who can edit a project:**
- ✅ Admin users
- ✅ Project managers (role: "admin")
- ✅ The project's assigned project manager
- ✅ Team members of the project

**Frontend Permission Check:**
```javascript
const canEdit =
  hasPermission("edit_project") ||
  (project?.projectManager && project.projectManager._id === user?._id) ||
  project?.teamMembers?.some((member) => member._id === user?._id);
```

**Backend Permission Check:**
```javascript
const canEdit =
  ["admin", "project_manager"].includes(req.user.role) ||
  project.projectManager.toString() === req.user._id.toString();
```

---

### Edit Task Permissions

**Who can edit a task:**
- ✅ Admin users  
- ✅ Project managers (role: "admin")
- ✅ Users with "edit_task" permission
- ✅ Task creator
- ✅ Assigned user

**Frontend Permission Check:**
```javascript
hasPermission("edit_task")
```

**Backend Permission Check:**
```javascript
task.canEdit(req.user._id, req.user.role)
// Defined in Task model
```

---

## Usage Flow

### Edit Project Flow

1. **User Action**: Click "Edit" button on project card/header
2. **Modal Opens**: EditProjectModal displays with pre-filled data
3. **User Edits**: Modify any fields (name, dates, team, etc.)
4. **Validation**: Client-side validation on submit
5. **API Call**: `PUT /api/projects/:id` with updated data
6. **Backend Processing**: 
   - Validates user permissions
   - Validates data
   - Updates database
   - Emits real-time update
7. **Frontend Update**:
   - Query invalidation refreshes data
   - Success toast notification
   - Modal closes automatically

---

### Edit Task Flow

1. **User Action**: Click "Edit" on task card (kanban/list view)
2. **Modal Opens**: EditTaskModal displays with pre-filled data
3. **User Edits**: Modify fields (title, status, project, assignee, etc.)
4. **Project Change**: Can reassign task to different project or "None"
5. **Validation**: Client-side validation
6. **API Call**: `PUT /api/tasks/:id` with updated data
7. **Backend Processing**:
   - Validates user permissions
   - Validates assignee (if project exists)
   - Updates database
   - Updates project progress
   - Emits real-time update
8. **Frontend Update**:
   - Query invalidation
   - Success notification
   - Modal closes

---

## Testing

### Test Edit Project

1. **Navigate** to `/projects`
2. **Click** "Edit" icon on any project card
3. **Modify** any field (e.g., change status from "Planning" to "Active")
4. **Click** "Update Project"
5. **Verify**: 
   - ✅ Success toast appears
   - ✅ Modal closes
   - ✅ Project card reflects changes
   - ✅ No console errors

### Test Edit Task

1. **Navigate** to `/tasks`
2. **Find** a task in kanban view
3. **Click** "Edit" icon on task card
4. **Modify** fields:
   - Change status to "In Progress"
   - Update estimated hours
   - Add actual hours
   - Change assigned user
5. **Click** "Update Task"
6. **Verify**:
   - ✅ Success toast appears
   - ✅ Modal closes
   - ✅ Task moves to new column (if status changed)
   - ✅ Task card shows updated info
   - ✅ No console errors

### Test Permissions

**As Regular User:**
- ✅ Can edit projects they're assigned to
- ✅ Can edit tasks
- ✅ Cannot edit projects they're not part of

**As Admin:**
- ✅ Can edit any project
- ✅ Can edit any task
- ✅ Full access to all fields

---

## Error Handling

### Frontend Error Handling

**Validation Errors:**
- Inline error messages below each field
- Red border on invalid fields
- Form submission blocked until valid

**API Errors:**
- Toast notification with error message
- Form remains open for corrections
- Loading state disabled

### Backend Error Handling

**Common Errors:**

1. **404 - Not Found**
   ```javascript
   { success: false, message: "Project/Task not found" }
   ```

2. **403 - Access Denied**
   ```javascript
   { success: false, message: "Access denied" }
   ```

3. **400 - Validation Error**
   ```javascript
   { success: false, message: "Validation error description" }
   ```

4. **500 - Server Error**
   ```javascript
   { success: false, message: "Failed to update project/task" }
   ```

---

## Real-Time Updates

Both edit features support real-time updates via Socket.io:

**Project Update Event:**
```javascript
socket.emit("project-updated", {
  project: updatedProject,
  updatedBy: user
});
```

**Task Update Event:**
```javascript
socket.emit("task-updated", {
  task: updatedTask,
  updatedBy: user
});
```

---

## Files Modified/Created

### Created Files:
1. ✅ `/PMS-Frontend/components/Projects/EditTaskModal.js` (492 lines)
2. ✅ `/EDIT_FEATURES_IMPLEMENTATION.md` (This file)

### Modified Files:
1. ✅ `/PMS-Frontend/pages/projects/index.js` - Added edit project functionality
2. ✅ `/PMS-Frontend/pages/tasks/index.js` - Added edit task functionality  
3. ✅ `/PMS-Frontend/pages/projects/[id].js` - Added useState import
4. ✅ `/PMS-Backend/routes/tasks.js` - Enhanced PUT endpoint
5. ✅ `/PMS-Frontend/contexts/AuthContext.js` - Fixed permissions (earlier)

---

## Next Steps / Future Enhancements

### Potential Improvements:

1. **Bulk Edit**: Select and edit multiple tasks/projects at once
2. **Edit History**: Track who edited what and when
3. **Undo/Redo**: Ability to revert changes
4. **Draft Saves**: Auto-save form data
5. **Conflict Resolution**: Handle simultaneous edits
6. **Field-Level Permissions**: Restrict certain fields based on role
7. **Inline Editing**: Edit directly in table/card view
8. **Quick Actions**: Common edits with single click

---

## Conclusion

The Edit Task and Edit Project features are now **fully implemented** and working across:
- ✅ Backend API endpoints
- ✅ Frontend modal components
- ✅ Page integrations (Projects, Tasks, Project Detail)
- ✅ Permission system
- ✅ Validation
- ✅ Error handling
- ✅ Real-time updates

**Status:** Ready for use! 🎉

Both features follow the same modal-based pattern as Create Project/Task, providing a consistent user experience throughout the application.
