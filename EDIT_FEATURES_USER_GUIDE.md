# Quick Start Guide - Edit Features

## How to Edit a Project

### From Projects List Page (`/projects`)

1. **Navigate** to the Projects page
2. **Locate** the project card you want to edit
3. **Click** the "Edit" icon (✏️ pencil icon) on the project card
   - Or click the three-dot menu and select "Edit"
4. **Edit Project Modal** will open with pre-filled data
5. **Modify** any fields you want to change:
   - Project Name
   - Description
   - Status (Planning, Active, On Hold, Completed, Cancelled)
   - Priority (Low, Medium, High, Urgent)
   - Start Date / End Date
   - Budget
   - Client Information
   - Project Manager
   - Team Members
6. **Click** "Update Project" button
7. **Done!** The project is updated immediately

### From Project Detail Page (`/projects/:id`)

1. **Navigate** to a specific project page
2. **Click** the "Edit" button in the project header
3. **Follow** the same steps as above

---

## How to Edit a Task

### From Tasks Page (`/tasks`)

#### Kanban View:
1. **Navigate** to the Tasks page
2. **Find** your task in one of the status columns
3. **Click** the "Edit" icon (✏️) on the task card
4. **Edit Task Modal** will open with pre-filled data
5. **Modify** any fields:
   - Task Title
   - Description
   - Project (can select "None" to unassign)
   - Status (To Do, In Progress, Review, Testing, Completed)
   - Priority (Low, Medium, High, Critical)
   - Assigned To
   - Due Date
   - Estimated Hours
   - Actual Hours
   - Tags
6. **Click** "Update Task" button
7. **Done!** Task updates and moves to appropriate column if status changed

#### List View:
1. **Switch** to List View (click list icon in header)
2. **Click** on a task row to view details
3. **Click** "Edit" button in the view modal
4. **Follow** the same steps as above

---

## Edit Features Overview

### What Can Be Edited?

#### Projects:
- ✅ Name and Description
- ✅ Status and Priority
- ✅ Timeline (Start/End dates)
- ✅ Budget
- ✅ Client Information
- ✅ Team Members
- ✅ Project Manager
- ✅ Department

#### Tasks:
- ✅ Title and Description
- ✅ Project Assignment (can reassign or unassign)
- ✅ Status and Priority
- ✅ Assigned User
- ✅ Due Date
- ✅ Estimated Hours
- ✅ Actual Hours
- ✅ Tags

---

## Permissions

### Who Can Edit Projects?
- ✅ **Admins** - Can edit any project
- ✅ **Project Managers** - Can edit any project
- ✅ **Project Owner** - Can edit their assigned projects
- ✅ **Team Members** - Can edit projects they're part of

### Who Can Edit Tasks?
- ✅ **Admins** - Can edit any task
- ✅ **Users with edit_task permission** - Can edit tasks
- ✅ **Task Creator** - Can edit their own tasks
- ✅ **Assigned User** - Can edit tasks assigned to them

---

## Tips & Best Practices

### For Projects:

1. **Status Changes**: 
   - Update status as project progresses
   - "Planning" → "Active" → "Completed"

2. **Team Management**:
   - Add/remove team members as needed
   - Ensure team has appropriate skills

3. **Timeline Updates**:
   - Adjust dates when scope changes
   - Keep timeline realistic

4. **Budget Tracking**:
   - Update budget if costs change
   - Monitor spending vs budget

### For Tasks:

1. **Status Updates**:
   - Move tasks through workflow: Todo → In Progress → Review → Testing → Completed
   - Update status regularly

2. **Time Tracking**:
   - Set realistic estimated hours
   - Track actual hours for accuracy
   - Compare estimated vs actual for future planning

3. **Project Reassignment**:
   - Can move tasks between projects
   - Select "None" to make task standalone

4. **Tags**:
   - Use tags for categorization
   - Examples: "urgent", "bug", "feature", "backend", "frontend"

---

## Common Actions

### Change Task Status
1. Edit task
2. Select new status from dropdown
3. Save
4. Task moves to new column in kanban view

### Reassign Task to Different Project
1. Edit task
2. Select new project from dropdown (or "None")
3. Save
4. Task now appears under new project

### Update Team Members
1. Edit project
2. Scroll to "Team Assignment"
3. Check/uncheck team members
4. Save
5. New members get access to project

### Track Time Spent
1. Edit task
2. Enter actual hours in "Actual Hours" field
3. Compare with estimated hours
4. Save
5. Use for time tracking reports

---

## Keyboard Shortcuts (When Modal is Open)

- **ESC** - Close modal without saving
- **Enter** - Submit form (when focus is not on textarea)
- **Tab** - Navigate between fields

---

## Validation Rules

### Project:
- ❗ Name is required
- ❗ Description is required
- ❗ Start date is required
- ❗ End date is required
- ❗ End date must be after start date
- ❗ Budget must be a number (if provided)
- ❗ Email must be valid format (if provided)

### Task:
- ❗ Title is required
- ❗ Estimated hours must be a number (if provided)
- ❗ Actual hours must be a number (if provided)
- ❗ All other fields are optional

---

## Troubleshooting

### Modal Won't Open
- **Check**: Do you have edit permissions?
- **Solution**: Contact admin if you should have access

### Changes Not Saving
- **Check**: Are all required fields filled?
- **Check**: Are there validation errors?
- **Solution**: Fix errors shown in red below fields

### "Access Denied" Error
- **Issue**: You don't have permission to edit
- **Solution**: Only project team members can edit

### Task Not Moving to New Column
- **Issue**: Status might not have changed
- **Solution**: Ensure you selected a different status and saved

### Team Members Not Showing
- **Issue**: Users might not exist in system
- **Solution**: Admin needs to create user accounts first

---

## Example Workflow

### Updating a Task as it Progresses:

**Day 1 - Starting Work:**
```
Edit Task:
- Status: "To Do" → "In Progress"
- Assigned To: Select yourself
- Save
```

**Day 3 - Partway Through:**
```
Edit Task:
- Actual Hours: 4 (update progress)
- Add tag: "in-development"
- Save
```

**Day 5 - Ready for Review:**
```
Edit Task:
- Status: "In Progress" → "Review"
- Actual Hours: 8
- Save
```

**Day 6 - Completed:**
```
Edit Task:
- Status: "Review" → "Completed"
- Actual Hours: 10 (final time)
- Save
```

---

## Support

If you encounter any issues:
1. Check this guide first
2. Verify you have proper permissions
3. Check browser console for errors (F12)
4. Contact system administrator

---

**Last Updated:** 2025-10-16  
**Version:** 1.0  
**Status:** ✅ Fully Functional
