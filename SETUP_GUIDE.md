# 🚀 Mobiloitte Project Management System - Complete Setup Guide

This guide will walk you through setting up the complete Mobiloitte Project Management System with both backend and frontend components.

## 📋 System Requirements

- **Node.js** v14 or higher
- **MongoDB** v4.4 or higher
- **npm** or **yarn**
- **Git**

## 🏗️ Architecture Overview

```
Mobiloitte PMS/
├── PMS-Backend/     # Node.js + Express + MongoDB
└── PMS-Frontend/    # Next.js + React + Tailwind CSS
```

## 🔧 Step-by-Step Setup

### Step 1: Database Setup

#### Option A: Local MongoDB Installation

**Windows:**
1. Download MongoDB Community Server from [mongodb.com](https://www.mongodb.com/try/download/community)
2. Install and start MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

**macOS (with Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-5.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/5.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-5.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
```

#### Option B: MongoDB Atlas (Cloud - Recommended for Production)

1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster (free tier available)
3. Create database user and get connection string
4. Whitelist your IP address

### Step 2: Backend Setup

```bash
# Navigate to backend directory
cd PMS-Backend

# Install dependencies
npm install

# Create environment file
cp env.example .env

# Edit .env file with your configuration
```

**Edit `.env` file:**
```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration (choose one)
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/mobiloitte_pms

# For MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/mobiloitte_pms

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d

# Email Configuration (optional - for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

**Start the backend server:**
```bash
# Development mode (with auto-reload)
npm run dev

# Production mode
npm start
```

**Verify backend is running:**
- Open `http://localhost:5000/api/health`
- You should see: `{"status":"OK","message":"Mobiloitte PMS Backend is running!"}`

### Step 3: Frontend Setup

```bash
# Navigate to frontend directory
cd ../PMS-Frontend

# Install dependencies
npm install

# Create environment file
cp env.local.example .env.local

# Edit .env.local file with your configuration
```

**Edit `.env.local` file:**
```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# App Configuration
NEXT_PUBLIC_APP_NAME=Mobiloitte PMS
NEXT_PUBLIC_APP_VERSION=1.0.0
```

**Start the frontend server:**
```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

**Verify frontend is running:**
- Open `http://localhost:3000`
- You should see the login page

### Step 4: Create Initial Admin User

You can create an admin user in two ways:

#### Option A: Using the Registration Page
1. Go to `http://localhost:3000/auth/register`
2. Fill in the form with role "Project Manager" or "Admin"
3. Register the account

#### Option B: Direct Database Insert (MongoDB)
```javascript
// Connect to MongoDB and run this script
use mobiloitte_pms

db.users.insertOne({
  name: "Admin User",
  email: "admin@mobiloitte.com",
  password: "$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj/RK.s5uO.6", // password: admin123
  role: "admin",
  department: "management",
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
})
```

## 🧪 Testing the Setup

### 1. Test Backend API
```bash
# Test health endpoint
curl http://localhost:5000/api/health

# Test user registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "role": "developer"
  }'
```

### 2. Test Frontend
1. Open `http://localhost:3000`
2. Register a new account or login with existing credentials
3. Navigate through different sections (Dashboard, Projects, Tasks, etc.)

## 🔐 Default Demo Credentials

For testing purposes, you can use these demo credentials:

```
Admin User:
Email: admin@mobiloitte.com
Password: admin123

Project Manager:
Email: pm@mobiloitte.com
Password: pm123

Developer:
Email: dev@mobiloitte.com
Password: dev123
```

## 🚀 Production Deployment

### Backend Deployment (Node.js)

**Using PM2:**
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start server.js --name "pms-backend"

# Save PM2 configuration
pm2 save
pm2 startup
```

**Using Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Frontend Deployment (Next.js)

**Vercel (Recommended):**
1. Connect GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically

**Manual Deployment:**
```bash
npm run build
npm start
```

**Using Docker:**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔧 Configuration Options

### Backend Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5000 |
| `NODE_ENV` | Environment | development |
| `MONGODB_URI` | MongoDB connection string | mongodb://localhost:27017/mobiloitte_pms |
| `JWT_SECRET` | JWT signing secret | Required |
| `JWT_EXPIRE` | JWT expiration time | 7d |
| `FRONTEND_URL` | Frontend URL for CORS | http://localhost:3000 |

### Frontend Environment Variables
| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | http://localhost:5000/api |
| `NEXT_PUBLIC_SOCKET_URL` | Socket.io server URL | http://localhost:5000 |

## 🐛 Troubleshooting

### Common Issues

**1. MongoDB Connection Error**
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running
```bash
# Check if MongoDB is running
sudo systemctl status mongod

# Start MongoDB
sudo systemctl start mongod
```

**2. Port Already in Use**
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution:** Kill process using the port
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

**3. CORS Error**
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solution:** Check `FRONTEND_URL` in backend `.env` file

**4. JWT Token Issues**
```
JsonWebTokenError: invalid token
```
**Solution:** Clear browser cookies and localStorage, then login again

**5. Module Not Found Errors**
```
Error: Cannot find module 'xyz'
```
**Solution:** Reinstall dependencies
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📊 System Features

### ✅ Completed Features
- ✅ User Authentication & Authorization (JWT)
- ✅ Role-based Access Control
- ✅ Project Management (CRUD)
- ✅ Task Management with Comments
- ✅ Team Management
- ✅ Real-time Updates (Socket.io)
- ✅ Responsive Dashboard
- ✅ User Management (Admin)
- ✅ API Documentation
- ✅ Modern UI with Tailwind CSS

### 🔄 Pending Features (Can be added)
- 📁 File Upload/Management
- 📧 Email Notifications
- 📊 Advanced Analytics
- 🔍 Advanced Search & Filters
- 📱 Mobile App
- 🌙 Dark Mode
- 📈 Time Tracking
- 📋 Kanban Board (Drag & Drop)

## 📞 Support

If you encounter any issues:

1. **Check the logs:**
   - Backend: Check console output
   - Frontend: Check browser console

2. **Verify configuration:**
   - Environment variables
   - Database connection
   - API endpoints

3. **Contact support:**
   - Create an issue in the repository
   - Contact Mobiloitte development team

## 🎉 Congratulations!

You now have a fully functional Project Management System running! 

**Next Steps:**
1. Create your admin account
2. Set up your first project
3. Invite team members
4. Start managing your projects efficiently

**Access URLs:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- API Health Check: http://localhost:5000/api/health
