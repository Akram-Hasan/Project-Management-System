# Two-Role System Implementation - Admin & User

## Overview
The PMS has been simplified to use only two user roles: **Admin** and **User**. A permanent admin account is automatically created on server startup, and only admins can create new users.

---

## Key Changes Summary

### 1. **Simplified Role System**
- **Before:** 6 roles (admin, project_manager, team_lead, developer, designer, tester)
- **After:** 2 roles (admin, user)

### 2. **Permanent Admin Account**
- Created automatically on server startup
- Credentials stored in environment variables
- Cannot be deleted

### 3. **Public Registration Disabled**
- `/auth/register` now shows a notice page
- Users can only be created by admins
- Self-registration is not permitted

### 4. **User Creation in Sidebar**
- "Create User" button added to sidebar (admin only)
- Quick access from any page
- Opens modal for internal user creation

---

## Permanent Admin Credentials

### Default Credentials (from env.example):
```
Email: admin@mobiloitte.com
Password: Admin@123456
```

### Environment Variables
Add these to your `.env` file in PMS-Backend:

```env
# Default Admin Account (Permanent - Created on Server Start)
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@mobiloitte.com
ADMIN_PASSWORD=Admin@123456
```

### ⚠️ Important Security Notes:
1. **Change the default password immediately after first login**
2. **Never commit the `.env` file to version control**
3. **Use strong passwords in production**
4. **Keep admin credentials secure**

---

## Files Modified

### Backend Files:

#### 1. `/PMS-Backend/models/User.js`
- **Changed:** Role enum from 6 roles to 2 roles (admin, user)
- **Impact:** Database schema now only accepts "admin" or "user"

#### 2. `/PMS-Backend/scripts/seedAdmin.js` (NEW)
- **Purpose:** Creates permanent admin account on server startup
- **Functionality:**
  - Checks if admin exists
  - Creates admin if not found
  - Uses credentials from environment variables
  - Logs creation status

#### 3. `/PMS-Backend/server.js`
- **Added:** Auto-seed admin on database connection
- **Import:** seedDefaultAdmin function
- **Timing:** Runs after MongoDB connection established

#### 4. `/PMS-Backend/env.example`
- **Added:** Admin credentials section
- **Variables:** ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD

#### 5. `/PMS-Backend/middleware/auth.js`
- **Updated:** requireManager and requireTeamLead now require admin role
- **Reason:** Backward compatibility with existing code

#### 6. `/PMS-Backend/routes/users.js`
- **Changed:** Default role from "developer" to "user"

#### 7. `/PMS-Backend/routes/auth.js`
- **Updated:** Role validation to only accept admin/user
- **Changed:** Default role to "user"

### Frontend Files:

#### 8. `/PMS-Frontend/components/Layout/Sidebar.js`
- **Added:** "Create User" button (admin only)
- **Added:** EditUserModal integration
- **Added:** Create user mutation
- **Updated:** Navigation roles to show Users/Analytics only to admins

#### 9. `/PMS-Frontend/components/Users/EditUserModal.js`
- **Updated:** Role dropdown to show only Admin/User
- **Changed:** Default role to "user"

#### 10. `/PMS-Frontend/pages/users/index.js`
- **Updated:** Role filter options (admin, user only)
- **Updated:** Role color coding
- **Updated:** User statistics (Total, Admins, Users)

#### 11. `/PMS-Frontend/pages/auth/register.js`
- **Replaced:** Registration form with notice page
- **Message:** Public registration disabled
- **Actions:** Redirect to login or home

---

## User Flow

### Admin Account Creation (Automatic)
```mermaid
graph TD
    A[Server Starts] --> B[Connect to MongoDB]
    B --> C{Admin Exists?}
    C -->|No| D[Create Admin from ENV]
    C -->|Yes| E[Skip Creation]
    D --> F[Log Success]
    E --> F
    F --> G[Server Ready]
```

### User Creation (Admin Only)
```mermaid
graph TD
    A[Admin Clicks Create User] --> B[Modal Opens]
    B --> C[Fill User Details]
    C --> D[Select Role: Admin/User]
    D --> E[Submit Form]
    E --> F{Valid?}
    F -->|Yes| G[Create User]
    F -->|No| H[Show Errors]
    G --> I[Success Toast]
    I --> J[Close Modal]
    J --> K[Refresh User List]
```

### Login Flow
```mermaid
graph TD
    A[User Visits /auth/login] --> B[Enter Credentials]
    B --> C{Valid?}
    C -->|Yes| D{Role?}
    C -->|No| E[Show Error]
    D -->|Admin| F[Full Access]
    D -->|User| G[Limited Access]
    F --> H[Redirect to Dashboard]
    G --> H
```

---

## Access Control Matrix

| Feature | Admin | User |
|---------|-------|------|
| Dashboard | ✅ | ✅ |
| Projects | ✅ | ✅ |
| Tasks | ✅ | ✅ |
| Teams | ✅ | ✅ |
| **Users Page** | ✅ | ❌ |
| **Analytics** | ✅ | ❌ |
| Settings | ✅ | ✅ |
| **Create User** | ✅ | ❌ |
| **Edit User** | ✅ | ❌ |
| **Delete User** | ✅ | ❌ |

---

## How to Use

### First Time Setup

1. **Start Backend Server:**
   ```bash
   cd PMS-Backend
   npm install
   npm start
   ```

2. **Check Console for Admin Creation:**
   ```
   ✅ Connected to MongoDB successfully
   🔐 Default admin account created successfully!
   📧 Email: admin@mobiloitte.com
   🔑 Password: Admin@123456
   ⚠️  Please change the password after first login!
   ```

3. **Start Frontend:**
   ```bash
   cd PMS-Frontend
   npm install
   npm run dev
   ```

4. **Login as Admin:**
   - Go to http://localhost:3000/auth/login
   - Email: `admin@mobiloitte.com`
   - Password: `Admin@123456`

5. **Change Admin Password:**
   - Go to Settings
   - Change password to something secure

### Creating New Users

#### Method 1: Sidebar Button (Recommended)
1. Click "Create User" in the sidebar (below Teams)
2. Fill in the form:
   - Name
   - Email
   - Password
   - Role (Admin or User)
   - Department
   - Designation
   - Phone (optional)
3. Click "Create User"
4. User can now login with provided credentials

#### Method 2: Users Page
1. Navigate to Users page
2. Click "Add User" button
3. Same form as Method 1

---

## API Endpoints

### User Creation (Admin Only)
```http
POST /api/users
Authorization: Bearer {admin_token}
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123",
  "role": "user",
  "department": "development",
  "designation": "Software Engineer",
  "phone": "+1234567890"
}
```

### Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "department": "development",
      "designation": "Software Engineer",
      "phone": "+1234567890",
      "isActive": true
    }
  }
}
```

---

## Security Features

### 1. **Role-Based Access Control**
- Only admins can create/edit/delete users
- Users have read-only access to user information
- Middleware enforces role requirements

### 2. **Password Security**
- Passwords hashed with bcrypt (12 rounds)
- Never stored or transmitted in plain text
- Minimum 6 characters required

### 3. **Environment-Based Admin**
- Admin credentials in environment variables
- Not hardcoded in source code
- Can be changed per environment

### 4. **Account Security**
- Admin cannot delete their own account
- Active/inactive status control
- Last login tracking

---

## Testing

### Test Admin Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@mobiloitte.com",
    "password": "Admin@123456"
  }'
```

### Test User Creation (as Admin)
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "TestPass123",
    "role": "user",
    "department": "development",
    "designation": "Developer"
  }'
```

### Test Access Control
```bash
# This should fail with 403 Forbidden
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer USER_TOKEN" \
  -d '{
    "name": "Unauthorized",
    "email": "unauthorized@example.com",
    "password": "pass123",
    "role": "user"
  }'
```

---

## Troubleshooting

### Admin Account Not Created
**Problem:** Admin doesn't exist after server start

**Solutions:**
1. Check `.env` file exists in PMS-Backend
2. Verify ADMIN_EMAIL, ADMIN_PASSWORD are set
3. Check MongoDB connection
4. Look for errors in console
5. Manually create admin:
   ```javascript
   // In MongoDB or Mongoose
   db.users.insertOne({
     name: "Admin",
     email: "admin@mobiloitte.com",
     password: "<bcrypt_hashed_password>",
     role: "admin",
     isActive: true
   })
   ```

### Cannot Access User Creation
**Problem:** "Create User" button not visible

**Solutions:**
1. Verify logged in as admin
2. Check user role in database
3. Clear browser cache
4. Check console for errors

### Registration Page Still Works
**Problem:** Users can still register

**Solutions:**
1. Clear Next.js cache: `rm -rf .next`
2. Restart frontend server
3. Hard refresh browser (Cmd+Shift+R)

### Role Validation Errors
**Problem:** "Invalid role" errors

**Solutions:**
1. Update existing users to use "admin" or "user"
2. Run migration script to update roles
3. Check User model enum values

---

## Migration from Old Roles

If you have existing users with old roles, run this MongoDB script:

```javascript
// Map old roles to new roles
db.users.updateMany(
  { role: { $in: ["project_manager", "team_lead"] } },
  { $set: { role: "admin" } }
);

db.users.updateMany(
  { role: { $in: ["developer", "designer", "tester"] } },
  { $set: { role: "user" } }
);
```

---

## Best Practices

### For Administrators:
1. ✅ Change default admin password immediately
2. ✅ Create strong passwords for new users
3. ✅ Only create admin accounts when necessary
4. ✅ Review user access regularly
5. ✅ Deactivate unused accounts

### For Security:
1. ✅ Never share admin credentials
2. ✅ Use environment variables for secrets
3. ✅ Enable HTTPS in production
4. ✅ Set up rate limiting
5. ✅ Monitor login attempts

### For Development:
1. ✅ Use separate admin accounts per environment
2. ✅ Keep `.env` out of version control
3. ✅ Document any role changes
4. ✅ Test permission boundaries
5. ✅ Maintain audit logs

---

## Future Enhancements

### Potential Improvements:
1. **Email Notifications** - Send credentials to new users
2. **Password Reset** - Self-service password recovery
3. **Two-Factor Authentication** - Enhanced security
4. **Audit Logs** - Track user creation/modification
5. **Bulk Import** - CSV upload for multiple users
6. **Role Permissions** - Granular permission system
7. **Session Management** - Active session tracking
8. **Account Lockout** - After failed login attempts

---

## Support

### Need Help?
- Check console logs for errors
- Review this documentation
- Verify environment variables
- Test with default credentials
- Contact system administrator

---

## Conclusion

The simplified two-role system provides:
- ✅ Easier access control
- ✅ Secure internal user management
- ✅ Automatic admin account creation
- ✅ Disabled public registration
- ✅ Streamlined user experience

The permanent admin account ensures you always have access to manage the system, while the simplified role structure makes it easier to understand and maintain access controls.
