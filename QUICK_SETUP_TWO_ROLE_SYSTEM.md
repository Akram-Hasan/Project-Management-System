# Quick Setup Guide - Two-Role System

## 🚀 Quick Start (5 Minutes)

### Step 1: Update Environment Variables
```bash
cd PMS-Backend
```

Add these lines to your `.env` file:
```env
# Default Admin Account
ADMIN_NAME=System Administrator
ADMIN_EMAIL=admin@mobiloitte.com
ADMIN_PASSWORD=Admin@123456
```

### Step 2: Restart Backend
```bash
# Stop the server if running (Ctrl+C)
npm start
```

**Look for this message:**
```
✅ Connected to MongoDB successfully
🔐 Default admin account created successfully!
📧 Email: admin@mobiloitte.com
🔑 Password: Admin@123456
⚠️  Please change the password after first login!
```

### Step 3: Restart Frontend
```bash
cd ../PMS-Frontend
# Stop the server if running (Ctrl+C)
rm -rf .next  # Clear cache
npm run dev
```

### Step 4: Login as Admin
1. Go to http://localhost:3000/auth/login
2. Enter credentials:
   - **Email:** `admin@mobiloitte.com`
   - **Password:** `Admin@123456`
3. Click "Sign In"

### Step 5: Verify Setup
✅ Check sidebar - should see "Create User" button
✅ Navigate to Users page - should have access
✅ Navigate to Analytics page - should have access
✅ Try creating a user via sidebar button

---

## 🎯 Quick Test - Create First User

1. Click **"Create User"** in the sidebar (below Teams)
2. Fill in:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `Test@123456`
   - Confirm Password: `Test@123456`
   - Role: `User`
   - Department: `Development`
   - Designation: `Developer`
3. Click **"Create User"**
4. See success toast ✅

---

## 🔐 Test User Login

1. Logout (click profile → logout)
2. Login with test user:
   - Email: `test@example.com`
   - Password: `Test@123456`
3. **Verify limited access:**
   - ❌ No "Create User" button in sidebar
   - ❌ No Users page access
   - ❌ No Analytics page access
   - ✅ Can access Dashboard, Projects, Tasks, Teams, Settings

---

## 📋 What Changed?

### Roles Simplified:
- ❌ ~~project_manager~~
- ❌ ~~team_lead~~
- ❌ ~~developer~~
- ❌ ~~designer~~
- ❌ ~~tester~~
- ✅ **admin** (full access)
- ✅ **user** (limited access)

### Public Registration Disabled:
- `/auth/register` now shows a notice
- Only admins can create users
- Users created from within the app

### Permanent Admin:
- Created automatically on server start
- Credentials from environment variables
- Always available

### New UI:
- "Create User" button in sidebar
- Simplified role selection (Admin/User only)
- Updated user statistics

---

## ⚡ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Open Create User Modal | Click sidebar button |
| Go to Users Page | Navigate to /users (admin only) |
| Login Page | Navigate to /auth/login |

---

## 🐛 Common Issues & Solutions

### Issue: Admin not created
**Solution:** 
```bash
# Check .env file exists
cat PMS-Backend/.env | grep ADMIN

# If not, add the admin variables and restart
```

### Issue: "Create User" button not showing
**Solution:**
```bash
# Clear cache and restart
cd PMS-Frontend
rm -rf .next
npm run dev
```

### Issue: Registration page still shows form
**Solution:**
```bash
# Hard refresh browser
# Mac: Cmd + Shift + R
# Windows: Ctrl + Shift + R
```

### Issue: Can't login with default admin
**Solution:**
```javascript
// Check MongoDB for admin user
db.users.findOne({ email: "admin@mobiloitte.com" })

// If doesn't exist, restart backend server
// It will auto-create the admin
```

---

## 📞 Need More Help?

- 📖 Full Documentation: [TWO_ROLE_SYSTEM_IMPLEMENTATION.md](./TWO_ROLE_SYSTEM_IMPLEMENTATION.md)
- 🔧 Check console logs for errors
- 🗄️ Verify MongoDB is running
- 🔑 Ensure .env file has admin credentials

---

## ✅ Success Checklist

- [ ] Backend server running
- [ ] Frontend server running
- [ ] .env file updated with admin credentials
- [ ] Admin account exists in database
- [ ] Can login as admin
- [ ] "Create User" button visible
- [ ] Can create a test user
- [ ] Test user can login
- [ ] Test user has limited access
- [ ] Registration page shows notice

---

## 🎉 You're All Set!

Your PMS now uses a simplified two-role system:
- **Admins** control everything
- **Users** have standard access
- **No public registration**
- **Automatic admin creation**

Start creating users and enjoy the streamlined experience! 🚀
