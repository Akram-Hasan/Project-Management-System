const nodemailer = require('nodemailer');

// Email configuration
const createTransporter = () => {
  // Check if email is configured
  const hasEmailConfig = 
    (process.env.EMAIL_USER && process.env.EMAIL_USER !== 'your_email@gmail.com' && process.env.EMAIL_PASS && process.env.EMAIL_PASS !== 'your_app_password') ||
    (process.env.SMTP_HOST && process.env.SMTP_PASS && process.env.SMTP_PASS !== 'your_sendgrid_api_key');
  
  if (!hasEmailConfig) {
    return null;
  }

  // For development, you can use a test account or SMTP service
  // For production, configure with your actual email service (Gmail, SendGrid, etc.)
  
  if (process.env.NODE_ENV === 'development' || (process.env.EMAIL_HOST || process.env.EMAIL_USER)) {
    // Using Gmail SMTP for development (you'll need to set up app passwords)
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  } else {
    // Production configuration (example with SendGrid)
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.sendgrid.net',
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER || 'apikey',
        pass: process.env.SMTP_PASS,
      },
    });
  }
};

// Send password reset email
const sendPasswordResetEmail = async (email, resetUrl, userName = 'User') => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('⚠️  Skipping password reset email - transporter not configured');
      console.log('⚠️  To enable email notifications:');
      console.log('⚠️  1. Edit PMS-Backend/.env file');
      console.log('⚠️  2. Set EMAIL_USER and EMAIL_PASS (for Gmail) OR SMTP_PASS (for SendGrid)');
      console.log('⚠️  3. Restart the server');
      return { success: false, message: 'Email not configured' };
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@example.com',
      to: email,
      subject: 'Reset Your Password - PMS',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Password Reset</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8f9fa;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
              font-weight: 600;
            }
            .button:hover {
              background: #5a6fd8;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #6c757d;
              font-size: 14px;
            }
            .warning {
              background: #fff3cd;
              border: 1px solid #ffeaa7;
              color: #856404;
              padding: 15px;
              border-radius: 5px;
              margin: 20px 0;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🔐 Password Reset Request</h1>
            <p>Project Management System</p>
          </div>
          
          <div class="content">
            <h2>Hello ${userName},</h2>
            
            <p>We received a request to reset your password for your PMS account. If you made this request, click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset My Password</a>
            </div>
            
            <div class="warning">
              <strong>⚠️ Important:</strong>
              <ul>
                <li>This link will expire in 15 minutes</li>
                <li>If you didn't request this reset, please ignore this email</li>
                <li>For security, never share this link with anyone</li>
              </ul>
            </div>
            
            <p>If the button doesn't work, you can copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background: #e9ecef; padding: 10px; border-radius: 5px; font-family: monospace;">
              ${resetUrl}
            </p>
            
            <p>If you have any questions or need assistance, please contact our support team.</p>
            
            <p>Best regards,<br>The PMS Team</p>
          </div>
          
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} PMS. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Password Reset Request - PMS
        
        Hello ${userName},
        
        We received a request to reset your password for your PMS account.
        
        To reset your password, please visit: ${resetUrl}
        
        This link will expire in 15 minutes.
        
        If you didn't request this reset, please ignore this email.
        
        Best regards,
        The PMS Team
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Password reset email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new Error('Failed to send password reset email');
  }
};

// Send welcome email (optional)
const sendWelcomeEmail = async (email, userName, tempPassword = null) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('⚠️  Skipping welcome email - transporter not configured');
      console.log('⚠️  To enable email notifications:');
      console.log('⚠️  1. Edit PMS-Backend/.env file');
      console.log('⚠️  2. Set EMAIL_USER and EMAIL_PASS (for Gmail) OR SMTP_PASS (for SendGrid)');
      console.log('⚠️  3. Restart the server');
      return { success: false, message: 'Email not configured' };
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@example.com',
      to: email,
      subject: 'Welcome to PMS',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8f9fa;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #6c757d;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🎉 Welcome to PMS!</h1>
          </div>
          
          <div class="content">
            <h2>Hello ${userName},</h2>
            
            <p>Welcome to the Project Management System! Your account has been created successfully.</p>
            
            ${tempPassword ? `
              <p><strong>Your temporary password:</strong> ${tempPassword}</p>
              <p>Please change this password after your first login for security.</p>
            ` : ''}
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/auth/login" class="button">Login to Your Account</a>
            </div>
            
            <p>You can now:</p>
            <ul>
              <li>Manage projects and tasks</li>
              <li>Collaborate with your team</li>
              <li>Track progress and deadlines</li>
              <li>Access real-time updates</li>
            </ul>
            
            <p>If you have any questions, please contact our support team.</p>
            
            <p>Best regards,<br>The PMS Team</p>
          </div>
          
          <div class="footer">
            <p>© ${new Date().getFullYear()} PMS. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Welcome email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending welcome email:', error);
    throw new Error('Failed to send welcome email');
  }
};

// Send task assignment email
const sendTaskAssignmentEmail = async (email, userName, taskDetails, assignedBy) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('⚠️  Skipping task assignment email - transporter not configured');
      console.log('⚠️  To enable email notifications:');
      console.log('⚠️  1. Edit PMS-Backend/.env file');
      console.log('⚠️  2. Set EMAIL_USER and EMAIL_PASS (for Gmail) OR SMTP_PASS (for SendGrid)');
      console.log('⚠️  3. Restart the server');
      return { success: false, message: 'Email not configured' };
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@example.com',
      to: email,
      subject: `New Task Assignment - ${taskDetails.title}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Task Assignment</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8f9fa;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .task-card {
              background: white;
              border: 1px solid #e9ecef;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .task-title {
              font-size: 18px;
              font-weight: 600;
              color: #2c3e50;
              margin-bottom: 10px;
            }
            .task-meta {
              display: flex;
              flex-wrap: wrap;
              gap: 15px;
              margin-bottom: 15px;
            }
            .meta-item {
              display: flex;
              align-items: center;
              gap: 5px;
              font-size: 14px;
              color: #6c757d;
            }
            .priority-badge {
              padding: 4px 8px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .priority-critical { background: #fee; color: #c53030; }
            .priority-high { background: #fff4e6; color: #d69e2e; }
            .priority-medium { background: #f0fff4; color: #38a169; }
            .priority-low { background: #e6f3ff; color: #3182ce; }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
              font-weight: 600;
            }
            .button:hover {
              background: #5a6fd8;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #6c757d;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>📋 New Task Assignment</h1>
            <p>Project Management System</p>
          </div>
          
          <div class="content">
            <h2>Hello ${userName},</h2>
            
            <p>You have been assigned a new task. Here are the details:</p>
            
            <div class="task-card">
              <div class="task-title">${taskDetails.title}</div>
              <div class="task-meta">
                <div class="meta-item">
                  <strong>Project:</strong> ${taskDetails.project?.name || 'No Project'}
                </div>
                <div class="meta-item">
                  <strong>Priority:</strong> 
                  <span class="priority-badge priority-${taskDetails.priority}">${taskDetails.priority}</span>
                </div>
                ${taskDetails.dueDate ? `
                <div class="meta-item">
                  <strong>Due Date:</strong> ${new Date(taskDetails.dueDate).toLocaleDateString()}
                </div>
                ` : ''}
                <div class="meta-item">
                  <strong>Assigned by:</strong> ${assignedBy.name}
                </div>
              </div>
              ${taskDetails.description ? `
              <div style="margin-top: 15px;">
                <strong>Description:</strong>
                <p style="margin-top: 5px; color: #6c757d;">${taskDetails.description}</p>
              </div>
              ` : ''}
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/tasks/${taskDetails._id}" class="button">View Task Details</a>
            </div>
            
            <p>Please review the task details and start working on it as soon as possible. If you have any questions, feel free to reach out to the project manager or team lead.</p>
            
            <p>Best regards,<br>The PMS Team</p>
          </div>
          
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} PMS. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        New Task Assignment - PMS
        
        Hello ${userName},
        
        You have been assigned a new task: "${taskDetails.title}"
        
        Project: ${taskDetails.project?.name || 'No Project'}
        Priority: ${taskDetails.priority?.toUpperCase()}
        ${taskDetails.dueDate ? `Due Date: ${new Date(taskDetails.dueDate).toLocaleDateString()}` : ''}
        Assigned by: ${assignedBy.name}
        
        ${taskDetails.description ? `Description: ${taskDetails.description}` : ''}
        
        View task details: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/tasks/${taskDetails._id}
        
        Best regards,
        The PMS Team
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Task assignment email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending task assignment email:', error);
    throw new Error('Failed to send task assignment email');
  }
};

// Send team addition email
const sendTeamAdditionEmail = async (email, userName, projectDetails, addedBy) => {
  try {
    const transporter = createTransporter();
    if (!transporter) {
      console.log('⚠️  Skipping team addition email - transporter not configured');
      console.log('⚠️  To enable email notifications:');
      console.log('⚠️  1. Edit PMS-Backend/.env file');
      console.log('⚠️  2. Set EMAIL_USER and EMAIL_PASS (for Gmail) OR SMTP_PASS (for SendGrid)');
      console.log('⚠️  3. Restart the server');
      return { success: false, message: 'Email not configured' };
    }
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@example.com',
      to: email,
      subject: `Welcome to Project - ${projectDetails.name}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Project Team Addition</title>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: white;
              padding: 30px;
              text-align: center;
              border-radius: 10px 10px 0 0;
            }
            .content {
              background: #f8f9fa;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .project-card {
              background: white;
              border: 1px solid #e9ecef;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .project-title {
              font-size: 18px;
              font-weight: 600;
              color: #2c3e50;
              margin-bottom: 10px;
            }
            .project-meta {
              display: flex;
              flex-wrap: wrap;
              gap: 15px;
              margin-bottom: 15px;
            }
            .meta-item {
              display: flex;
              align-items: center;
              gap: 5px;
              font-size: 14px;
              color: #6c757d;
            }
            .status-badge {
              padding: 4px 8px;
              border-radius: 12px;
              font-size: 12px;
              font-weight: 600;
              text-transform: uppercase;
            }
            .status-active { background: #f0fff4; color: #38a169; }
            .status-planning { background: #fff4e6; color: #d69e2e; }
            .status-on_hold { background: #fee; color: #c53030; }
            .status-completed { background: #e6f3ff; color: #3182ce; }
            .button {
              display: inline-block;
              background: #667eea;
              color: white;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
              font-weight: 600;
            }
            .button:hover {
              background: #5a6fd8;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e9ecef;
              color: #6c757d;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>👥 Welcome to the Team!</h1>
            <p>Project Management System</p>
          </div>
          
          <div class="content">
            <h2>Hello ${userName},</h2>
            
            <p>Great news! You have been added to a project team. Here are the project details:</p>
            
            <div class="project-card">
              <div class="project-title">${projectDetails.name}</div>
              <div class="project-meta">
                <div class="meta-item">
                  <strong>Status:</strong> 
                  <span class="status-badge status-${projectDetails.status}">${projectDetails.status}</span>
                </div>
                <div class="meta-item">
                  <strong>Priority:</strong> ${projectDetails.priority?.charAt(0).toUpperCase() + projectDetails.priority?.slice(1)}
                </div>
                ${projectDetails.startDate ? `
                <div class="meta-item">
                  <strong>Start Date:</strong> ${new Date(projectDetails.startDate).toLocaleDateString()}
                </div>
                ` : ''}
                ${projectDetails.endDate ? `
                <div class="meta-item">
                  <strong>End Date:</strong> ${new Date(projectDetails.endDate).toLocaleDateString()}
                </div>
                ` : ''}
                <div class="meta-item">
                  <strong>Added by:</strong> ${addedBy.name}
                </div>
              </div>
              ${projectDetails.description ? `
              <div style="margin-top: 15px;">
                <strong>Description:</strong>
                <p style="margin-top: 5px; color: #6c757d;">${projectDetails.description}</p>
              </div>
              ` : ''}
            </div>
            
            <div style="text-align: center;">
              <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/projects/${projectDetails._id}" class="button">View Project Details</a>
            </div>
            
            <p>As a team member, you can now:</p>
            <ul>
              <li>View project details and timeline</li>
              <li>Access assigned tasks</li>
              <li>Collaborate with team members</li>
              <li>Track project progress</li>
            </ul>
            
            <p>If you have any questions about the project or your role, please reach out to the project manager.</p>
            
            <p>Best regards,<br>The PMS Team</p>
          </div>
          
          <div class="footer">
            <p>This is an automated message. Please do not reply to this email.</p>
            <p>© ${new Date().getFullYear()} PMS. All rights reserved.</p>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to Project Team - PMS
        
        Hello ${userName},
        
        You have been added to the project team for: "${projectDetails.name}"
        
        Project Status: ${projectDetails.status?.toUpperCase()}
        Priority: ${projectDetails.priority?.charAt(0).toUpperCase() + projectDetails.priority?.slice(1)}
        ${projectDetails.startDate ? `Start Date: ${new Date(projectDetails.startDate).toLocaleDateString()}` : ''}
        ${projectDetails.endDate ? `End Date: ${new Date(projectDetails.endDate).toLocaleDateString()}` : ''}
        Added by: ${addedBy.name}
        
        ${projectDetails.description ? `Description: ${projectDetails.description}` : ''}
        
        View project details: ${process.env.FRONTEND_URL || 'http://localhost:3000'}/projects/${projectDetails._id}
        
        Best regards,
        The PMS Team
      `,
    };

    const result = await transporter.sendMail(mailOptions);
    console.log('Team addition email sent:', result.messageId);
    return { success: true, messageId: result.messageId };
  } catch (error) {
    console.error('Error sending team addition email:', error);
    throw new Error('Failed to send team addition email');
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendWelcomeEmail,
  sendTaskAssignmentEmail,
  sendTeamAdditionEmail,
};
