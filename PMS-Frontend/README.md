# Mobiloitte Project Management System - Frontend

A modern, responsive project management system frontend built with Next.js, React, and Tailwind CSS.

## 🚀 Features

- **Modern UI/UX** - Clean, intuitive interface with Tailwind CSS
- **Real-time Updates** - Socket.io integration for live collaboration
- **Responsive Design** - Works perfectly on desktop, tablet, and mobile
- **Role-based Access** - Different views and permissions based on user roles
- **Dark Mode Support** - Toggle between light and dark themes
- **PWA Ready** - Progressive Web App capabilities
- **Performance Optimized** - Built with Next.js for optimal performance

## 📋 Prerequisites

Before running this application, make sure you have:

- **Node.js** (v14 or higher)
- **npm** or **yarn**
- **Backend API** running (see PMS-Backend README)

## 🛠️ Installation & Setup

### 1. Clone the repository
```bash
git clone <repository-url>
cd PMS-Frontend
```

### 2. Install dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Configuration
Create a `.env.local` file in the root directory:

```bash
cp .env.local.example .env.local
```

Edit the `.env.local` file with your configuration:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000

# App Configuration
NEXT_PUBLIC_APP_NAME=Mobiloitte PMS
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 4. Start the development server
```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:3000`

### 5. Build for production
```bash
npm run build
npm start
# or
yarn build
yarn start
```

## 📱 Features Overview

### 🔐 Authentication
- **Login/Register** - Secure authentication with JWT
- **Role-based Access** - Different permissions for different user roles
- **Password Reset** - Forgot password functionality
- **Profile Management** - Update user profile and settings

### 📊 Dashboard
- **Overview Statistics** - Key metrics and KPIs
- **Recent Activity** - Latest updates and changes
- **Quick Actions** - Fast access to common tasks
- **Personalized Content** - Role-based dashboard content

### 📁 Project Management
- **Project Creation** - Create and configure new projects
- **Project Overview** - Detailed project information and progress
- **Team Assignment** - Assign team members to projects
- **File Management** - Upload and manage project files
- **Progress Tracking** - Visual progress indicators

### ✅ Task Management
- **Kanban Board** - Drag-and-drop task management
- **Task Creation** - Create detailed tasks with assignments
- **Comments & Collaboration** - Team communication on tasks
- **Subtasks** - Break down complex tasks
- **Due Dates & Priorities** - Organize tasks by importance and deadlines

### 👥 Team Management
- **Team Creation** - Organize users into teams
- **Role Management** - Assign roles and permissions
- **Member Management** - Add/remove team members
- **Team Analytics** - Performance metrics and insights

### 📈 Analytics & Reporting
- **Project Analytics** - Detailed project performance metrics
- **Team Performance** - Individual and team productivity insights
- **Time Tracking** - Monitor time spent on tasks and projects
- **Custom Reports** - Generate detailed reports

## 🎨 UI Components

### Design System
- **Color Palette** - Consistent brand colors
- **Typography** - Inter font family with proper hierarchy
- **Spacing** - Consistent spacing using Tailwind CSS
- **Icons** - Heroicons for consistent iconography

### Component Library
- **Buttons** - Various button styles and states
- **Forms** - Input fields, selects, textareas with validation
- **Cards** - Content containers with consistent styling
- **Modals** - Overlay dialogs for actions and information
- **Tables** - Data tables with sorting and pagination
- **Badges** - Status indicators and labels

## 🔧 Technical Stack

- **Framework**: Next.js 14
- **UI Library**: React 18
- **Styling**: Tailwind CSS
- **State Management**: React Query + Context API
- **Real-time**: Socket.io Client
- **HTTP Client**: Axios
- **Form Handling**: React Hook Form
- **Notifications**: React Hot Toast
- **Icons**: Heroicons
- **Date Handling**: date-fns

## 📁 Project Structure

```
PMS-Frontend/
├── components/          # Reusable UI components
│   ├── Layout/         # Layout components (Header, Sidebar, etc.)
│   ├── Forms/          # Form components
│   ├── UI/             # Basic UI components
│   └── Features/       # Feature-specific components
├── contexts/           # React contexts
│   ├── AuthContext.js  # Authentication context
│   └── SocketContext.js # Socket.io context
├── pages/              # Next.js pages
│   ├── auth/           # Authentication pages
│   ├── dashboard.js    # Main dashboard
│   ├── projects/       # Project management pages
│   ├── tasks/          # Task management pages
│   ├── teams/          # Team management pages
│   └── users/          # User management pages
├── styles/             # Global styles
├── utils/              # Utility functions
│   ├── api.js          # API client and endpoints
│   ├── constants.js    # App constants
│   └── helpers.js      # Helper functions
├── hooks/              # Custom React hooks
└── public/             # Static assets
```

## 🚀 Deployment

### Vercel (Recommended)
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### Manual Deployment
```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker Deployment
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

## 🔒 Security Features

- **JWT Authentication** - Secure token-based authentication
- **CSRF Protection** - Cross-site request forgery protection
- **XSS Prevention** - Cross-site scripting protection
- **Input Validation** - Client and server-side validation
- **Role-based Access Control** - Granular permissions system

## 📱 PWA Features

- **Offline Support** - Basic offline functionality
- **Install Prompt** - Add to home screen capability
- **Push Notifications** - Real-time notifications
- **Background Sync** - Sync data when connection is restored

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

## 🎯 Performance Optimization

- **Code Splitting** - Automatic code splitting with Next.js
- **Image Optimization** - Next.js Image component
- **Lazy Loading** - Components and routes loaded on demand
- **Caching** - React Query for efficient data caching
- **Bundle Analysis** - Analyze bundle size and optimization

## 🌐 Browser Support

- **Chrome** (latest)
- **Firefox** (latest)
- **Safari** (latest)
- **Edge** (latest)
- **Mobile browsers** (iOS Safari, Chrome Mobile)

## 🐛 Troubleshooting

### Common Issues

1. **API Connection Error**
   - Ensure backend server is running
   - Check API URL in environment variables
   - Verify CORS settings

2. **Authentication Issues**
   - Clear browser cookies and localStorage
   - Check JWT token expiration
   - Verify API endpoints

3. **Build Errors**
   - Clear `.next` folder and rebuild
   - Check for TypeScript errors
   - Verify all dependencies are installed

4. **Socket Connection Issues**
   - Check Socket.io server is running
   - Verify WebSocket support in browser
   - Check firewall/proxy settings

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team at Mobiloitte
- Check the documentation wiki

## 📄 License

This project is licensed under the MIT License.
