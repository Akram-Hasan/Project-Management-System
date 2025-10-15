# Mobiloitte Project Management System - Backend

A comprehensive project management system backend built with Node.js, Express.js, MongoDB, and Socket.io for real-time collaboration.

## 🚀 Features

- **User Authentication & Authorization** (JWT-based)
- **Project Management** (CRUD operations, team assignments)
- **Task Management** (Kanban-style, comments, subtasks)
- **Team Management** (Role-based access control)
- **Real-time Updates** (Socket.io integration)
- **File Upload Support** (Multer integration)
- **Email Notifications** (Nodemailer)
- **Comprehensive API Documentation**

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd PMS-Backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root directory and copy the contents from `env.example`:

```bash
cp env.example .env
```

Edit the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database Configuration
MONGODB_URI=mongodb://localhost:27017/mobiloitte_pms

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_change_this_in_production
JWT_EXPIRE=7d

# Email Configuration (for notifications)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### 4. Database Setup

#### Option A: Local MongoDB
1. Install MongoDB on your system
2. Start MongoDB service:
   ```bash
   # Windows
   net start MongoDB
   
   # macOS (with Homebrew)
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

#### Option B: MongoDB Atlas (Cloud)
1. Create a free account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get your connection string and update `MONGODB_URI` in `.env`

### 5. Start the server

#### Development mode (with auto-reload)
```bash
npm run dev
```

#### Production mode
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user profile
- `PUT /api/auth/profile` - Update user profile
- `PUT /api/auth/change-password` - Change password
- `POST /api/auth/refresh-token` - Refresh JWT token
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users` - Get all users (Admin/Manager)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user (Admin)
- `DELETE /api/users/:id` - Delete user (Admin)
- `GET /api/users/stats/overview` - Get user statistics
- `GET /api/users/search` - Search users

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create new project (Manager+)
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project (Admin/PM)
- `GET /api/projects/stats/overview` - Get project statistics

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task by ID
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/comments` - Add comment to task
- `POST /api/tasks/:id/subtasks` - Add subtask
- `PUT /api/tasks/:id/subtasks/:subtaskId` - Toggle subtask completion

### Teams
- `GET /api/teams` - Get all teams
- `POST /api/teams` - Create new team (Manager+)
- `GET /api/teams/:id` - Get team by ID
- `PUT /api/teams/:id` - Update team
- `DELETE /api/teams/:id` - Delete team (Manager+)
- `POST /api/teams/:id/members` - Add team member
- `DELETE /api/teams/:id/members/:userId` - Remove team member
- `GET /api/teams/stats/overview` - Get team statistics

## 🔐 User Roles & Permissions

### Roles
- **Admin** - Full system access
- **Project Manager** - Can manage projects and teams
- **Team Lead** - Can manage team members and tasks
- **Developer** - Can work on assigned tasks
- **Designer** - Can work on design tasks
- **Tester** - Can work on testing tasks

### Permission Matrix
| Action | Admin | PM | Team Lead | Developer | Designer | Tester |
|--------|-------|----|-----------|-----------|-----------| -------|
| Create Project | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Edit Project | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Create Task | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Edit Task | ✅ | ✅ | ✅ | Own/Assigned | Own/Assigned | Own/Assigned |
| Manage Users | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Create Team | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Team | ✅ | ✅ | Own Team | ❌ | ❌ | ❌ |

## 🔌 Real-time Features

The application uses Socket.io for real-time updates:

### Events
- `project-created` - New project created
- `project-updated` - Project updated
- `task-created` - New task created
- `task-updated` - Task updated
- `task-comment-added` - Comment added to task

### Usage
```javascript
// Join project room for real-time updates
socket.emit('join-project', projectId);

// Listen for task updates
socket.on('task-updated', (data) => {
  console.log('Task updated:', data);
});
```

## 📁 Project Structure

```
PMS-Backend/
├── models/           # Database models
│   ├── User.js
│   ├── Project.js
│   ├── Task.js
│   └── Team.js
├── routes/           # API routes
│   ├── auth.js
│   ├── users.js
│   ├── projects.js
│   ├── tasks.js
│   └── teams.js
├── middleware/       # Custom middleware
│   ├── auth.js
│   └── validation.js
├── uploads/          # File uploads (created automatically)
├── server.js         # Main server file
├── package.json      # Dependencies
└── README.md         # This file
```

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## 🚀 Deployment

### Environment Variables for Production
Make sure to set these environment variables in production:

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=your_super_secure_jwt_secret
FRONTEND_URL=https://your-frontend-domain.com
```

### PM2 (Process Manager)
```bash
# Install PM2 globally
npm install -g pm2

# Start application with PM2
pm2 start server.js --name "pms-backend"

# Monitor
pm2 monit

# Restart
pm2 restart pms-backend
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env`
   - Verify network connectivity for Atlas

2. **JWT Token Issues**
   - Ensure `JWT_SECRET` is set in `.env`
   - Check token expiration settings

3. **CORS Issues**
   - Verify `FRONTEND_URL` in `.env`
   - Check CORS configuration in `server.js`

4. **Port Already in Use**
   ```bash
   # Find process using port 5000
   lsof -i :5000
   
   # Kill process
   kill -9 <PID>
   ```

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team at Mobiloitte

## 📄 License

This project is licensed under the MIT License.
