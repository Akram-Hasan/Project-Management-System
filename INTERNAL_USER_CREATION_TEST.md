# Internal User Creation - Quick Test Guide

## Prerequisites
- Backend server running on `http://localhost:5000`
- Frontend running on `http://localhost:3000`
- Admin user logged in

## Test 1: Create a New User via UI

### Steps:
1. Login as an admin user
2. Navigate to the Users page (`/users`)
3. Click the "Add User" button in the top right
4. Fill in the form:
   - **Name:** Test User
   - **Email:** testuser@example.com
   - **Password:** password123
   - **Confirm Password:** password123
   - **Role:** Developer
   - **Department:** Development
   - **Designation:** Junior Developer
   - **Phone:** +1234567890 (optional)
5. Click "Create User"

### Expected Results:
- ✅ Success toast: "User created successfully!"
- ✅ Modal closes automatically
- ✅ New user appears in the users list
- ✅ User details are correct in the table

## Test 2: Form Validation

### Steps:
1. Click "Add User" button
2. Try to submit without filling required fields

### Expected Results:
- ❌ Form shows validation errors:
  - "Name is required"
  - "Email is required"
  - "Password is required"
  - "Role is required"
  - "Department is required"
  - "Designation is required"

### Steps (Email Validation):
1. Enter invalid email (e.g., "notanemail")
2. Try to submit

### Expected Results:
- ❌ Shows "Email is invalid"

### Steps (Password Validation):
1. Enter password shorter than 6 characters
2. Try to submit

### Expected Results:
- ❌ Shows "Password must be at least 6 characters"

### Steps (Password Match):
1. Enter different passwords in Password and Confirm Password
2. Try to submit

### Expected Results:
- ❌ Shows "Passwords do not match"

## Test 3: Duplicate Email Prevention

### Steps:
1. Create a user with email: duplicate@example.com
2. Try to create another user with the same email

### Expected Results:
- ❌ Error toast: "User with this email already exists"
- ❌ Modal stays open
- ❌ User is not created

## Test 4: Edit Existing User

### Steps:
1. Click the menu (three dots) on any user row
2. Select "Edit User"
3. Modify the name to "Updated Name"
4. Leave password fields empty
5. Click "Update User"

### Expected Results:
- ✅ Success toast: "User updated successfully!"
- ✅ Modal closes
- ✅ User name is updated in the list
- ✅ Password remains unchanged

## Test 5: Edit User with Password Change

### Steps:
1. Edit a user
2. Enter new password: newpassword123
3. Confirm password: newpassword123
4. Click "Update User"

### Expected Results:
- ✅ User updated successfully
- ✅ User can login with new password

## Test 6: Permission Check (Non-Admin)

### Steps:
1. Logout admin user
2. Login as a non-admin user (developer, designer, etc.)
3. Navigate to `/users`

### Expected Results:
- ✅ Page shows users list (if they have manage_users permission)
- ❌ "Add User" button should NOT be visible
- ❌ "Edit User" option should NOT be available in menu
- ❌ "Delete User" option should NOT be available in menu

## Test 7: Direct API Test (using cURL or Postman)

### Create User Request:
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "name": "API Test User",
    "email": "apitest@example.com",
    "password": "password123",
    "role": "developer",
    "department": "development",
    "designation": "Test Engineer",
    "phone": "+1234567890"
  }'
```

### Expected Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "API Test User",
      "email": "apitest@example.com",
      "role": "developer",
      "department": "development",
      "phone": "+1234567890",
      "designation": "Test Engineer",
      "skills": [],
      "isActive": true
    }
  }
}
```

### Unauthorized Request (No Token):
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Unauthorized User",
    "email": "unauthorized@example.com",
    "password": "password123"
  }'
```

### Expected Response:
```json
{
  "success": false,
  "message": "No token provided"
}
```
Status: 401 Unauthorized

### Non-Admin Request:
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer NON_ADMIN_TOKEN" \
  -d '{
    "name": "Forbidden User",
    "email": "forbidden@example.com",
    "password": "password123"
  }'
```

### Expected Response:
```json
{
  "success": false,
  "message": "Access denied. Admin role required."
}
```
Status: 403 Forbidden

## Test 8: User Status Check

### Steps:
1. Create a new user
2. Check database directly or use API to verify:

### Expected Database Values:
- `isActive`: true (default)
- `createdAt`: Current timestamp
- `updatedAt`: Current timestamp
- `password`: Hashed (bcrypt, starts with `$2a$12$`)
- `role`: As specified or "developer" (default)
- `department`: As specified or "development" (default)

## Test 9: Login with New User

### Steps:
1. Create a user with specific credentials:
   - Email: newuser@example.com
   - Password: MyPassword123
2. Logout admin
3. Login with the new credentials

### Expected Results:
- ✅ Login successful
- ✅ Token received
- ✅ Redirected to dashboard
- ✅ User can access the system

## Test 10: Edge Cases

### Very Long Name:
- Enter a name with 100+ characters
- Expected: Backend should trim or validate max length

### Special Characters in Email:
- Try email: test+special@example.com
- Expected: Should be accepted (valid email format)

### Empty Password on Edit:
- Edit user, leave password blank
- Expected: Password remains unchanged

### Password Only (No Confirmation) on Edit:
- Enter new password but leave confirmation empty
- Expected: Validation error "Passwords do not match"

## Troubleshooting

### Issue: "Add User" button doesn't appear
**Solution:** 
- Check if logged in user has admin role
- Verify `hasPermission("create_user")` returns true
- Check console for permission errors

### Issue: Error toast shows "Failed to create user"
**Solution:**
- Open browser console for detailed error
- Check backend logs for server errors
- Verify all required fields are filled
- Check database connection

### Issue: Modal doesn't close after successful creation
**Solution:**
- Check if `createUserMutation.isSuccess` is true
- Verify `queryClient.invalidateQueries("users")` is called
- Check for JavaScript errors in console

### Issue: Password not working for new user
**Solution:**
- Verify password is being hashed (check database)
- Ensure bcrypt is working correctly
- Check User model's `pre('save')` hook

## Success Criteria

All tests should pass with:
- ✅ Users created successfully via UI
- ✅ Validation prevents invalid data
- ✅ Duplicate emails rejected
- ✅ Passwords hashed properly
- ✅ Admin-only access enforced
- ✅ New users can login
- ✅ Edit functionality works
- ✅ API returns correct responses
- ✅ No console errors
- ✅ Toast notifications appear correctly

## Cleanup

After testing, you can delete test users:
1. Navigate to Users page
2. Click menu on test user
3. Select "Delete User"
4. Confirm deletion

Or via API:
```bash
curl -X DELETE http://localhost:5000/api/users/USER_ID \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```
