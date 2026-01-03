<div align="center">
  <h1>🌊 Dayflow HRMS</h1>
  <p><strong>Every workday, perfectly aligned.</strong></p>
  <p>A modern, full-featured Human Resource Management System built with Next.js, Node.js, Express, and MongoDB</p>
  
  <p>
    <img src="https://img.shields.io/badge/Next.js-16.1-black?style=flat-square&logo=next.js" alt="Next.js">
    <img src="https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react" alt="React">
    <img src="https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js" alt="Node.js">
    <img src="https://img.shields.io/badge/MongoDB-8.0-47A248?style=flat-square&logo=mongodb" alt="MongoDB">
    <img src="https://img.shields.io/badge/License-MIT-blue?style=flat-square" alt="License">
  </p>
</div>

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Demo Accounts](#-demo-accounts)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 👤 Employee Features
| Feature | Description |
|---------|-------------|
| 📅 **Attendance Tracking** | Easy check-in/check-out with interactive calendar view |
| 🏖️ **Leave Management** | Apply for leaves (Paid, Sick, Unpaid) and track balances |
| 👤 **Profile Management** | Update personal info, upload profile picture & documents |
| 💰 **Payroll View** | View detailed salary structure (read-only) |
| 📊 **Dashboard** | Personal stats, recent activity, and motivational quotes |

### 👨‍💼 Admin/HR Features
| Feature | Description |
|---------|-------------|
| 👥 **Employee Management** | View, search, and manage all employees |
| ✅ **Leave Approvals** | Approve or reject leave requests with comments |
| 📊 **Attendance Overview** | View and manage attendance records for all employees |
| 💵 **Payroll Management** | Update employee salary structures |
| 📈 **Analytics Dashboard** | Company-wide statistics and insights |

### 🔐 Security Features
- JWT-based authentication
- Role-based access control (Employee/Admin)
- Password hashing with bcrypt
- Protected API routes

---

## 🛠️ Tech Stack

### Frontend
- **Framework:** Next.js 16.1 (React 19)
- **Styling:** CSS3 with CSS Variables
- **Charts:** Chart.js with react-chartjs-2
- **State Management:** React Context API

### Backend
- **Runtime:** Node.js 18+
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (JSON Web Tokens)
- **Password Security:** bcryptjs

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.0 or higher
- **npm** or **yarn**
- **MongoDB** (local installation or MongoDB Atlas account)
  - *Note: The app includes a MongoDB Memory Server fallback for demo purposes*

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/dayflow.git
   cd dayflow
   ```

2. **Install Backend Dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install Frontend Dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Configuration

1. **Backend Configuration**
   
   Copy the example environment file:
   ```bash
   cd server
   cp .env.example .env
   ```
   
   Edit `.env` with your settings:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/dayflow_hrms
   JWT_SECRET=your_secure_secret_key_here
   JWT_EXPIRES_IN=7d
   ```
   
   > 💡 **Tip:** Generate a secure JWT secret:
   > ```bash
   > node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   > ```

2. **Frontend Configuration** (Optional)
   
   ```bash
   cd client
   cp .env.example .env.local
   ```

### Running the Application

1. **Start MongoDB** (if running locally)
   ```bash
   mongod
   ```
   > If MongoDB is not available, the server will automatically use an in-memory database for demo purposes.

2. **Start the Backend Server**
   ```bash
   cd server
   npm run dev
   ```
   Server runs at `http://localhost:5000`

3. **Start the Frontend** (in a new terminal)
   ```bash
   cd client
   npm run dev
   ```
   Frontend runs at `http://localhost:3000`

---

## 📁 Project Structure

```
dayflow/
├── 📂 client/                    # Next.js Frontend
│   ├── 📂 src/
│   │   ├── 📂 components/        # Reusable React components
│   │   │   └── 📂 layout/        # Layout components (Sidebar, Topbar)
│   │   ├── 📂 context/           # React Context providers
│   │   │   ├── AuthContext.js    # Authentication state
│   │   │   ├── ThemeContext.js   # Theme management
│   │   │   └── ToastContext.js   # Toast notifications
│   │   ├── 📂 pages/             # Next.js pages
│   │   │   ├── 📂 admin/         # Admin-only pages
│   │   │   ├── dashboard.js      # Main dashboard
│   │   │   ├── attendance.js     # Attendance page
│   │   │   ├── leaves.js         # Leave management
│   │   │   ├── profile.js        # User profile
│   │   │   ├── login.js          # Login page
│   │   │   └── register.js       # Registration page
│   │   ├── 📂 styles/            # Global CSS styles
│   │   └── 📂 utils/             # Utility functions
│   ├── 📂 public/                # Static assets
│   ├── .env.example              # Environment template
│   └── package.json
│
├── 📂 server/                    # Express.js Backend
│   ├── 📂 middleware/            # Express middleware
│   │   └── auth.js               # JWT authentication
│   ├── 📂 models/                # Mongoose models
│   │   ├── User.js               # User schema
│   │   ├── Attendance.js         # Attendance schema
│   │   └── Leave.js              # Leave schema
│   ├── 📂 routes/                # API routes
│   │   ├── auth.js               # Authentication routes
│   │   ├── employee.js           # Employee routes
│   │   ├── admin.js              # Admin routes
│   │   ├── attendance.js         # Attendance routes
│   │   └── leave.js              # Leave routes
│   ├── .env.example              # Environment template
│   ├── index.js                  # Server entry point
│   └── package.json
│
├── .gitignore                    # Git ignore rules
└── README.md                     # This file
```

---

## 📡 API Documentation

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login user | Public |
| GET | `/api/auth/me` | Get current user | Private |

### Employee Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/employee/profile` | Get profile | Private |
| PUT | `/api/employee/profile` | Update profile | Private |
| GET | `/api/employee/dashboard` | Get dashboard stats | Private |

### Attendance Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/attendance/check-in` | Check in | Private |
| POST | `/api/attendance/check-out` | Check out | Private |
| GET | `/api/attendance/today` | Get today's attendance | Private |
| GET | `/api/attendance/history` | Get attendance history | Private |

### Leave Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/leave/apply` | Apply for leave | Private |
| GET | `/api/leave/my-leaves` | Get user's leaves | Private |
| DELETE | `/api/leave/:id` | Cancel leave request | Private |

### Admin Endpoints

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/api/admin/employees` | Get all employees | Admin |
| PUT | `/api/admin/employees/:id` | Update employee | Admin |
| GET | `/api/admin/leaves` | Get all leave requests | Admin |
| PUT | `/api/admin/leave/:id` | Approve/Reject leave | Admin |
| PUT | `/api/admin/payroll/:id` | Update payroll | Admin |
| GET | `/api/admin/stats` | Get dashboard stats | Admin |

---

## 👤 Demo Accounts

When running with MongoDB Memory Server (demo mode), the following accounts are automatically created:

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@dayflow.com` | `admin123` |
| Employee | `john@dayflow.com` | `john123` |

> ⚠️ **Note:** In demo mode, data is stored in memory and will be lost when the server restarts.

---

## 🎨 Design System

Dayflow features a modern, clean UI with:

- **Primary Color:** Ocean Blue (`#0066cc`)
- **Typography:** Inter font family
- **Theme:** Light/Dark mode support
- **Animations:** Smooth fade-in, slide-in effects
- **Components:** Cards, badges, buttons with consistent styling

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">
  <p>Made with ☕ by the Dayflow Team</p>
  <p>⭐ Star this repo if you find it helpful!</p>
</div>
