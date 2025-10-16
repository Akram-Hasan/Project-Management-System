# Team Members Add/Update Fix

## Issue
When trying to add or update team members in a project, the error "One or more team members not found" appeared even though the team members existed in the database.

## Root Cause
The issue was a **data format mismatch** between frontend and backend:

### Frontend Format
The [`EditProjectModal`](file:///Users/admin/Desktop/Project-Management-System/PMS-Frontend/components/Projects/EditProjectModal.js) component sends team members as a **simple array of user IDs**:
```javascript
teamMembers: ["userId1", "userId2", "userId3"]
```

### Backend Expected Format
The Project model schema expects team members as an **array of objects**:
```javascript
teamMembers: [
  {
    user: "userId1",
    role: "developer",
    joinedAt: new Date()
  },
  {
    user: "userId2",
    role: "developer", 
    joinedAt: new Date()
  }
]
```

### Validation Logic Issue
The backend validation code in [`/PMS-Backend/routes/projects.js`](file:///Users/admin/Desktop/Project-Management-System/PMS-Backend/routes/projects.js) was trying to extract user IDs using:
```javascript
const userIds = teamMembers.map((member) => member.user);
```

When the frontend sent a simple array of strings, `member.user` would be `undefined`, causing the validation to fail.

## Solution
Updated the backend [`/PMS-Backend/routes/projects.js`](file:///Users/admin/Desktop/Project-Management-System/PMS-Backend/routes/projects.js) to handle **both formats**:

### 1. Create Project Endpoint (POST `/api/projects`)
- Added flexible validation to handle both array formats
- Automatically transforms simple ID arrays to proper object format
- Lines updated: 136-157

### 2. Update Project Endpoint (PUT `/api/projects/:id`)
- Same flexible validation and transformation
- Lines updated: 307-340

### Code Changes
```javascript
// Verify team members exist if provided
if (teamMembers && teamMembers.length > 0) {
  // Handle both formats: array of IDs or array of objects with user property
  const userIds = teamMembers.map((member) => 
    typeof member === 'string' ? member : member.user
  );
  const users = await User.find({ _id: { $in: userIds } });

  if (users.length !== userIds.length) {
    return res.status(400).json({
      success: false,
      message: "One or more team members not found",
    });
  }

  // Transform simple array of IDs to proper format if needed
  if (typeof teamMembers[0] === 'string') {
    req.body.teamMembers = teamMembers.map((userId) => ({
      user: userId,
      role: 'developer',
      joinedAt: new Date()
    }));
  }
}
```

## Testing
1. **Create Project**: Can now add team members when creating a new project
2. **Update Project**: Can now add/remove team members when editing an existing project
3. **Backward Compatibility**: Still supports the object format if frontend is updated later

## Impact
- ✅ Fixed team member addition in Create Project modal
- ✅ Fixed team member updates in Edit Project modal  
- ✅ No frontend changes required
- ✅ Maintains backward compatibility
- ✅ All existing projects remain unaffected

## Files Modified
1. [`/PMS-Backend/routes/projects.js`](file:///Users/admin/Desktop/Project-Management-System/PMS-Backend/routes/projects.js)
   - Lines 136-157 (Create endpoint)
   - Lines 307-340 (Update endpoint)

## Status
✅ **FIXED** - Backend server restarted with changes applied
