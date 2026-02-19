# 🔧 Calibration Management System

A comprehensive web application for managing instrument calibrations, technicians, and calibration schedules. Built with FastAPI backend and React frontend.

## ✨ Features

### 🔐 Authentication & User Management
- **User Registration & Login** - Secure authentication with JWT tokens
- **Password Reset** - Email-based password recovery
- **Role-based Access** - Manager and technician roles

### 📊 Instrument Management
- **Add/Edit/Delete Instruments** - Full CRUD operations for calibration instruments
- **Serial Number Tracking** - Unique identification for each instrument
- **Manufacturer & Model Details** - Complete instrument specifications
- **Department Assignment** - Organize instruments by department

### 👨‍🔬 Technician Management
- **Technician Profiles** - Complete technician information management
- **Contact Details** - Email and phone number tracking
- **Department Assignment** - Assign technicians to specific departments

### 📅 Calibration Scheduling
- **Calibration Dates** - Track when instruments are due for calibration
- **Frequency Management** - Set calibration intervals (monthly, quarterly, etc.)
- **Status Tracking** - Real-time status updates (OK, Due Soon, Overdue)
- **Automatic Updates** - Status automatically updates based on due dates

### 🔔 Notifications & Alerts
- **Due Date Alerts** - Notifications for upcoming calibrations
- **Overdue Warnings** - Alerts for past-due calibrations
- **Priority Levels** - Medium and high priority notifications
- **Mark Complete** - One-click calibration completion

### 📈 Dashboard & Analytics
- **Overview Statistics** - Total instruments, technicians, and calibrations
- **Performance Metrics** - Technician efficiency tracking
- **Department Overview** - Department-wise instrument distribution
- **Real-time Updates** - Live data refresh

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern, fast web framework for building APIs
- **SQLAlchemy** - SQL toolkit and ORM
- **PostgreSQL** - Primary database
- **SQLite** - Fallback database for development
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **Pydantic** - Data validation using Python type annotations

### Frontend
- **React** - JavaScript library for building user interfaces
- **Vite** - Fast build tool and development server
- **Axios** - HTTP client for API requests
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing

## 🚀 Installation & Setup

### Prerequisites
- Python 3.8+
- Node.js 16+
- PostgreSQL (optional, SQLite fallback available)

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd calibrations/backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   # On Windows
   ./venv/Scripts/activate
   # On macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration**
   Create a `.env` file in `backend/app/`:
   ```env
   DATABASE_URL=postgresql://username:password@localhost/calibration_db
   SECRET_KEY=your-secret-key-here
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ```

5. **Database Setup**
   ```bash
   # The database tables will be created automatically when you start the server
   ```

6. **Start the backend server**
   ```bash
   uvicorn app.main:app 
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd ../frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

## 📚 API Documentation

### Authentication Endpoints

#### POST `/signup`
Register a new user account.
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "company": "Tech Corp",
  "department": "Engineering",
  "role": "Manager",
  "password": "securepassword"
}
```

#### POST `/login`
Authenticate user and get access token.
```json
{
  "email": "john@example.com",
  "password": "securepassword"
}
```

#### POST `/reset-password`
Reset user password.
```json
{
  "email": "john@example.com",
  "new_password": "newsecurepassword"
}
```

### Instrument Endpoints

#### GET `/api/instruments/`
Get all instruments for the authenticated user.

#### POST `/api/instruments/`
Create a new instrument.
```json
{
  "serial_number": "INST001",
  "model": "Model X",
  "manufacturer": "TechCorp",
  "department": "Engineering",
  "technician": "John Doe",
  "frequency": 6,
  "calibration_date": "2024-02-15",
  "notes": "Annual calibration"
}
```

#### PUT `/api/instruments/{instrument_id}/`
Update an existing instrument.

#### PATCH `/api/instruments/{instrument_id}/`
Partially update an instrument (e.g., mark calibration complete).
```json
{
  "complete_calibration": true,
  "frequency": 6
}
```

#### DELETE `/api/instruments/{instrument_id}/`
Delete an instrument.

### Technician Endpoints

#### GET `/api/technicians/`
Get all technicians for the authenticated user.

#### POST `/api/technicians/`
Create a new technician.
```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "phone": "+1234567890",
  "department": "Quality Control"
}
```

## 🎯 Usage Guide

### Getting Started

1. **Register/Login** - Create an account or login to access the system
2. **Add Technicians** - Create technician profiles in the "Add Technician" section
3. **Add Instruments** - Add calibration instruments with complete details
4. **Monitor Dashboard** - View overview and statistics on the main dashboard
5. **Check Notifications** - Monitor due dates and overdue calibrations
6. **Mark Complete** - Update calibration status when completed

### Key Features

#### Dashboard Overview
- View total instruments and technicians
- Monitor calibration status distribution
- Track technician performance metrics
- Department-wise instrument overview

#### Instrument Management
- Add instruments with serial numbers
- Set calibration frequencies
- Assign technicians
- Track calibration dates and status

#### Notification System
- Real-time alerts for due calibrations
- Priority-based notifications
- One-click completion marking
- Automatic status updates

## 🔧 Configuration

### Database Configuration
The system supports both PostgreSQL and SQLite:

- **PostgreSQL** (Production): Set `DATABASE_URL` in environment variables
- **SQLite** (Development): Automatic fallback if no PostgreSQL URL is provided

### Security Configuration
- **JWT Secret Key**: Set `SECRET_KEY` in environment variables
- **Token Expiration**: Configure `ACCESS_TOKEN_EXPIRE_MINUTES`
- **Password Hashing**: Uses bcrypt for secure password storage

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Check PostgreSQL service is running
   - Verify database credentials in `.env` file
   - Ensure database exists

2. **Port Already in Use**
   - Change port in uvicorn command: `--port 8001`
   - Kill existing processes using the port

3. **Module Not Found Errors**
   - Ensure virtual environment is activated
   - Reinstall dependencies: `pip install -r requirements.txt`

4. **Frontend Build Issues**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version compatibility

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Commit your changes: `git commit -m 'Add feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📞 Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the API documentation at `http://localhost:8000/docs`

---

**Built with ❤️ using FastAPI and React**
# Calibration-planner

