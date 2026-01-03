const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employee');
const adminRoutes = require('./routes/admin');
const attendanceRoutes = require('./routes/attendance');
const leaveRoutes = require('./routes/leave');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/leave', leaveRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Dayflow HRMS Server is running' });
});

// MongoDB Connection with Memory Server fallback
const connectDB = async () => {
  // First try to connect to the configured MongoDB
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000
    });
    console.log('✅ MongoDB Connected Successfully');
    return true;
  } catch (error) {
    console.log('⚠️  Could not connect to MongoDB at', process.env.MONGODB_URI);
    console.log('🔄 Starting MongoDB Memory Server for demo...\n');

    // Fall back to Memory Server
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const mongoUri = mongoServer.getUri();

      await mongoose.connect(mongoUri);
      console.log('✅ MongoDB Memory Server Connected Successfully');
      console.log('📝 Note: Data will be lost when server restarts (demo mode)\n');

      // Create demo admin user
      await createDemoUsers();

      return true;
    } catch (memError) {
      console.error('❌ Memory Server Error:', memError.message);
      return false;
    }
  }
};

// Create demo users for testing
const createDemoUsers = async () => {
  const User = require('./models/User');

  try {
    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: 'admin@dayflow.com' });
    if (existingAdmin) return;

    // Create Admin
    await User.create({
      employeeId: 'ADMIN001',
      email: 'admin@dayflow.com',
      password: 'admin123',
      role: 'Admin',
      profile: {
        fullName: 'Admin User',
        phone: '+91 9876543210',
        address: '123 Admin Street, Tech Park',
        jobDetails: {
          department: 'Human Resources',
          position: 'HR Manager',
          joiningDate: new Date('2023-01-15')
        },
        salaryStructure: {
          baseSalary: 75000,
          hra: 15000,
          allowances: 10000,
          deductions: 5000
        }
      },
      leaveBalance: { paid: 12, sick: 6, unpaid: 0 }
    });

    // Create Employee
    await User.create({
      employeeId: 'EMP001',
      email: 'employee@dayflow.com',
      password: 'employee123',
      role: 'Employee',
      profile: {
        fullName: 'John Doe',
        phone: '+91 9876543211',
        address: '456 Employee Lane, Business District',
        jobDetails: {
          department: 'Engineering',
          position: 'Software Developer',
          joiningDate: new Date('2024-03-01')
        },
        salaryStructure: {
          baseSalary: 50000,
          hra: 10000,
          allowances: 5000,
          deductions: 3000
        }
      },
      leaveBalance: { paid: 10, sick: 5, unpaid: 0 }
    });

    // Create another Employee
    await User.create({
      employeeId: 'EMP002',
      email: 'jane@dayflow.com',
      password: 'jane123',
      role: 'Employee',
      profile: {
        fullName: 'Jane Smith',
        phone: '+91 9876543212',
        address: '789 Developer Road, Innovation Hub',
        jobDetails: {
          department: 'Marketing',
          position: 'Marketing Lead',
          joiningDate: new Date('2024-06-15')
        },
        salaryStructure: {
          baseSalary: 55000,
          hra: 11000,
          allowances: 6000,
          deductions: 3500
        }
      },
      leaveBalance: { paid: 11, sick: 6, unpaid: 0 }
    });

    console.log('👥 Demo users created:');
    console.log('   Admin:    admin@dayflow.com / admin123');
    console.log('   Employee: employee@dayflow.com / employee123');
    console.log('   Employee: jane@dayflow.com / jane123\n');
  } catch (err) {
    console.log('Demo users may already exist');
  }
};

const PORT = process.env.PORT || 5000;

connectDB().then((connected) => {
  if (connected) {
    app.listen(PORT, () => {
      console.log(`🚀 Dayflow Server running on http://localhost:${PORT}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    });
  } else {
    console.log('\n⚠️  Server not started due to database connection failure.');
    process.exit(1);
  }
});
