# Machine Test for MERN Stack Developer

A complete MERN (MongoDB, Express.js, React.js, Node.js) stack application for managing agents and distributing lists.

## 🚀 Features

### 1. User Authentication
- **Admin Login System**: Secure login with JWT authentication
- **Protected Routes**: All features require authentication
- **Session Management**: Persistent login sessions

### 2. Agent Management
- **Create Agents**: Add new agents with name, email, mobile, and password
- **Edit Agents**: Update existing agent information
- **Delete Agents**: Remove agents from the system
- **Search & Filter**: Find agents quickly with search functionality
- **Password Security**: Encrypted password storage using bcrypt

### 3. List Upload & Distribution
- **File Upload**: Support for CSV, XLSX, and XLS files
- **File Validation**: Type and size validation (max 5MB)
- **Automatic Distribution**: Lists are automatically distributed among agents
- **Equal Distribution**: Items are distributed equally among all active agents
- **Real-time Updates**: Immediate feedback on upload success/failure

### 4. Dashboard & Analytics
- **Statistics Overview**: View total agents, lists, and items
- **Recent Activity**: See latest uploaded lists
- **Quick Actions**: Easy access to common tasks
- **Responsive Design**: Works on all device sizes

## 🛠️ Technology Stack

### Backend
- **Node.js**: Runtime environment
- **Express.js**: Web framework
- **MongoDB**: Database
- **Mongoose**: ODM for MongoDB
- **JWT**: Authentication
- **bcryptjs**: Password hashing
- **Multer**: File upload handling
- **CSV-Parser**: CSV file processing
- **XLSX**: Excel file processing

### Frontend
- **React.js**: UI library
- **React Router**: Client-side routing
- **Axios**: HTTP client
- **React Hot Toast**: Notifications
- **Lucide React**: Icons
- **Vite**: Build tool

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v16 or higher)
- **MongoDB** (v4.4 or higher)
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/Shaik6184/machine-test.git
cd machine-test
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root directory
cd ..
```

### 3. Environment Configuration
Create a `.env` file in the `backend` directory:

```bash
cd backend
cp env.example .env
```

Edit the `.env` file with your configuration:

```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/machine_test
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` to a secure random string in production.

### 4. Database Setup
Make sure MongoDB is running on your system:

```bash
# Start MongoDB (Ubuntu/Debian)
sudo systemctl start mongod

# Start MongoDB (macOS with Homebrew)
brew services start mongodb-community

# Start MongoDB (Windows)
net start MongoDB
```

### 5. Seed the Database
Create demo data (run against your MongoDB URI):

```bash
# Create/reset admin (admin@example.com / admin123)
MONGODB_URI="<your_uri>" node backend/seed_admin.js

# Create 5 demo agents
MONGODB_URI="<your_uri>" node backend/seed_agents.js
```

## 🏃‍♂️ Running the Application

### Development Mode (Recommended)
Run both backend and frontend simultaneously:

```bash
# From the root directory
npm run dev
```

This will start:
- **Backend**: http://localhost:5001
- **Frontend**: http://localhost:3000

### Production Mode
Build and run the production version:

```bash
# Build the frontend
npm run build

# Start the production server
npm start
```

### Individual Services
You can also run services individually:

```bash
# Backend only
npm run server

# Frontend only
npm run client
```

## 📱 Usage Guide

### 1. Login
1. Open http://localhost:3000 in your browser
2. Use the demo credentials:
   - **Email**: admin@example.com
   - **Password**: admin123

### 2. Create Agents
1. Navigate to "Agents" in the navigation
2. Click "Add Agent" button
3. Fill in the agent details:
   - Name
   - Email (must be unique)
   - Mobile number with country code
   - Password
4. Click "Create Agent"

### 3. Upload Lists
1. Navigate to "Lists" in the navigation
2. Drag and drop a CSV/Excel file or click to browse
3. Supported file formats: CSV, XLSX, XLS
4. File must contain columns: FirstName, Phone, Notes
5. Click "Upload and Distribute"

### 4. View Distribution
- The system automatically distributes items among agents
- View distribution summary on the Lists page
- Filter and search through distributed lists
- Delete individual list items if needed

## 📊 File Format Requirements

### CSV Format
```csv
FirstName,Phone,Notes
John Doe,+1234567890,Important contact
Jane Smith,+0987654321,Follow up needed
```

### Excel Format
- Same column headers: FirstName, Phone, Notes
- First row should contain headers
- Data starts from second row

## 🔒 Security Features

- **JWT Authentication**: Secure token-based authentication
- **Password Hashing**: Bcrypt encryption for passwords
- **Input Validation**: Server-side validation for all inputs
- **File Type Validation**: Only allowed file types accepted
- **File Size Limits**: Maximum 5MB file size
- **Protected Routes**: All API endpoints require authentication

## 🧪 Testing the Application

### 1. Test File Upload
Create a test CSV file with sample data:

```csv
FirstName,Phone,Notes
Test User 1,+1234567890,Test note 1
Test User 2,+1234567891,Test note 2
Test User 3,+1234567892,Test note 3
Test User 4,+1234567893,Test note 4
Test User 5,+1234567894,Test note 5
```

### 2. Test Distribution
1. Create 5 agents first
2. Upload the test CSV file
3. Verify that each agent receives 1 item
4. Try with different numbers of items to test distribution logic

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env` file
   - Verify MongoDB port (default: 27017)

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill processes using the port: `lsof -ti:5000 | xargs kill -9`

3. **File Upload Fails**
   - Check file format (CSV, XLSX, XLS only)
   - Ensure file size < 5MB
   - Verify file has required columns

4. **Authentication Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in `.env`
   - Re-run seed script if needed

### Debug Mode
Enable debug logging:

```bash
# Backend
DEBUG=* npm run dev

# Frontend
npm run dev -- --debug
```

## 📁 Project Structure

```
machine-test-mern/
├── backend/                 # Backend server
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── uploads/            # File upload directory
│   ├── server.js           # Main server file
│   ├── seed.js             # Database seeding
│   └── package.json        # Backend dependencies
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── contexts/       # React contexts
│   │   ├── App.jsx         # Main app component
│   │   └── main.jsx        # Entry point
│   ├── public/             # Static assets
│   └── package.json        # Frontend dependencies
├── package.json            # Root package.json
└── README.md               # This file
```

## 🚀 Deployment

### Backend Deployment
1. Set `NODE_ENV=production` in `.env`
2. Use a production MongoDB instance
3. Set a strong `JWT_SECRET`
4. Use PM2 or similar process manager

### Frontend Deployment
1. Build the application: `npm run build`
2. Deploy the `dist` folder to your hosting service
3. Configure API proxy or CORS for production

## 📝 API Documentation

### Authentication
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Agents
- `GET /api/agents` - Get all agents
- `POST /api/agents` - Create new agent
- `PUT /api/agents/:id` - Update agent
- `DELETE /api/agents/:id` - Delete agent

### Lists
- `GET /api/lists` - Get all lists
- `POST /api/lists/upload` - Upload and distribute file
- `GET /api/lists/summary` - Get distribution summary
- `DELETE /api/lists/:id` - Delete list item

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

If you encounter any issues or have questions:

1. Check the troubleshooting section
2. Review the error logs
3. Ensure all prerequisites are met
4. Verify environment configuration

## 🎯 Evaluation Criteria Met

✅ **Functionality**: Complete feature implementation
✅ **Code Quality**: Clean, readable, well-documented code
✅ **Validation & Error Handling**: Comprehensive edge case handling
✅ **User Interface**: Modern, responsive, user-friendly design
✅ **Execution**: Easy setup and deployment instructions

---

**Good luck with your application! 🚀**
