# Mobiloitte Project Management System

A comprehensive, full-stack project management system built with modern web technologies for efficient team collaboration and project tracking.

## 🚀 Features

### Core Functionality
- **User Authentication & Authorization** - JWT-based auth with role-based access control
- **Project Management** - Create, edit, delete, and track projects with full CRUD operations
- **Task Management** - Kanban board with drag-and-drop functionality for task status updates
- **Team Management** - Organize teams by department with member assignment and role management
- **Real-time Updates** - Socket.io integration for live collaboration
- **Dashboard Analytics** - Comprehensive overview with project statistics and progress tracking

### Advanced Features
- **Role-Based Access Control** - Admin, Project Manager, Team Lead, Developer, Designer, Tester roles
- **Advanced Filtering & Search** - Multi-criteria filtering for projects, tasks, and teams
- **File Management** - Project file attachments and document sharing
- **Timeline Tracking** - Project milestones and deadline management
- **Budget Tracking** - Project budget monitoring and cost analysis
- **Client Management** - Client information and communication tracking

## 🛠 Tech Stack

### Frontend
- **Next.js 13** - React framework with App Router
- **React 18** - Modern React with hooks and context
- **Tailwind CSS** - Utility-first CSS framework
- **React Query** - Data fetching and caching
- **Socket.io Client** - Real-time communication
- **React Beautiful DnD** - Drag and drop functionality
- **Headless UI** - Accessible UI components
- **Heroicons** - Beautiful SVG icons
- **React Hot Toast** - User notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **Socket.io** - Real-time bidirectional communication
- **Bcryptjs** - Password hashing
- **Express Validator** - Input validation
- **CORS** - Cross-origin resource sharing

## 📁 Project Structure

```
Project Management System/
├── PMS-Backend/                 # Backend API server
│   ├── models/                  # Database models
│   │   ├── User.js
│   │   ├── Project.js
│   │   ├── Task.js
│   │   └── Team.js
│   ├── routes/                  # API routes
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── projects.js
│   │   ├── tasks.js
│   │   └── teams.js
│   ├── middleware/              # Custom middleware
│   │   ├── auth.js
│   │   └── validation.js
│   ├── server.js               # Main server file
│   └── package.json
├── PMS-Frontend/               # Frontend React application
│   ├── pages/                  # Next.js pages
│   │   ├── auth/               # Authentication pages
│   │   ├── projects/           # Project management pages
│   │   ├── teams/              # Team management pages
│   │   └── dashboard.js        # Main dashboard
│   ├── components/             # React components
│   │   ├── Layout/             # Layout components
│   │   ├── Projects/           # Project-related components
│   │   ├── Teams/              # Team-related components
│   │   └── UI/                 # Reusable UI components
│   ├── contexts/               # React contexts
│   │   ├── AuthContext.js
│   │   └── SocketContext.js
│   ├── utils/                  # Utility functions
│   │   └── api.js              # API configuration
│   └── styles/                 # CSS styles
│       └── globals.css
├── SETUP_GUIDE.md              # Detailed setup instructions
├── INTEGRATION_TESTING.md      # Comprehensive testing guide
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Project-Management-System
```

### 2. Backend Setup
```bash
cd PMS-Backend
npm install
cp env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Frontend Setup
```bash
cd PMS-Frontend
npm install
cp env.local.example .env.local
# Edit .env.local with your configuration
npm run dev
```

### 4. Database Setup
```bash
# Start MongoDB service
# Create database: mobiloitte_pms
# The application will create collections automatically
```

### 5. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 🔧 Configuration

### Backend Environment Variables (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mobiloitte_pms
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### Frontend Environment Variables (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 👥 User Roles & Permissions

### Admin
- Full system access
- User management
- Team management
- Project management
- Analytics access

### Project Manager
- Project creation and management
- Team assignment
- Task management
- Client communication
- Project analytics

### Team Lead
- Team member management
- Task assignment
- Project oversight
- Team analytics

### Developer/Designer/Tester
- Task management
- Project participation
- File uploads
- Comments and updates

## 📊 API Documentation

### Authentication Endpoints
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile
- `POST /api/auth/logout` - User logout

### Project Endpoints
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project by ID
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Task Endpoints
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create task
- `PUT /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task

### Team Endpoints
- `GET /api/teams` - Get all teams
- `POST /api/teams` - Create team
- `PUT /api/teams/:id` - Update team
- `DELETE /api/teams/:id` - Delete team

## 🧪 Testing

### Manual Testing
Follow the comprehensive testing guide in `INTEGRATION_TESTING.md` for detailed test cases.

### Key Test Areas
1. **Authentication Flow** - Registration, login, logout
2. **Project Management** - CRUD operations, team assignment
3. **Task Management** - Kanban board, drag-and-drop
4. **Team Management** - Member assignment, role management
5. **Real-time Features** - Socket.io updates
6. **Responsive Design** - Mobile and desktop compatibility

## 🚀 Deployment

### Backend Deployment
1. Set up MongoDB Atlas or local MongoDB
2. Configure environment variables
3. Deploy to Heroku, Vercel, or AWS
4. Set up SSL certificates

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy to Vercel, Netlify, or AWS
3. Configure environment variables
4. Set up custom domain

### Production Considerations
- Use MongoDB Atlas for database
- Implement Redis for session storage
- Set up CDN for static assets
- Configure monitoring and logging
- Implement backup strategies

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **Password Hashing** - Bcrypt for password security
- **Input Validation** - Server-side validation for all inputs
- **CORS Protection** - Cross-origin request security
- **Role-Based Access** - Granular permission system
- **SQL Injection Prevention** - Mongoose ODM protection
- **XSS Protection** - Input sanitization

## 📈 Performance Optimizations

- **React Query Caching** - Efficient data fetching and caching
- **Pagination** - Large dataset handling
- **Lazy Loading** - Component and route-based code splitting
- **Image Optimization** - Next.js automatic image optimization
- **Database Indexing** - Optimized MongoDB queries
- **Real-time Updates** - Efficient Socket.io implementation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

## 🎯 Roadmap

### Phase 1 (Completed)
- ✅ User authentication and authorization
- ✅ Project management system
- ✅ Task management with Kanban board
- ✅ Team management
- ✅ Real-time updates
- ✅ Dashboard analytics

### Phase 2 (Future)
- 🔄 Advanced reporting and analytics
- 🔄 Mobile application
- 🔄 Integration with external tools
- 🔄 Advanced notification system
- 🔄 Time tracking
- 🔄 Resource management

### Phase 3 (Future)
- 🔄 AI-powered project insights
- 🔄 Advanced workflow automation
- 🔄 Multi-tenant support
- 🔄 Advanced security features
- 🔄 API marketplace

---

## 🎉 Getting Started

Ready to start using the Project Management System? Follow these steps:

1. **Set up the development environment** using the setup guide
2. **Create your first user account** through the registration page
3. **Create a project** and assign team members
4. **Add tasks** and organize them using the Kanban board
5. **Invite team members** and start collaborating!

For detailed setup instructions, see `SETUP_GUIDE.md`.
For comprehensive testing, see `INTEGRATION_TESTING.md`.

---

**Built with ❤️ for Mobiloitte**
