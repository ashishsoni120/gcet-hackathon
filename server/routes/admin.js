const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Leave = require('../models/Leave');
const Attendance = require('../models/Attendance');
const { protect, adminOnly } = require('../middleware/auth');

// All routes require admin privileges
router.use(protect);
router.use(adminOnly);

// @route   GET /api/admin/employees
// @desc    Get all employees
// @access  Admin
router.get('/employees', async (req, res) => {
    try {
        const { search, department, status } = req.query;

        let query = {};

        if (search) {
            query.$or = [
                { 'profile.fullName': { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { employeeId: { $regex: search, $options: 'i' } }
            ];
        }

        if (department) {
            query['profile.jobDetails.department'] = department;
        }

        if (status === 'active') {
            query.isActive = true;
        } else if (status === 'inactive') {
            query.isActive = false;
        }

        const employees = await User.find(query).sort({ createdAt: -1 });

        // Get today's attendance status for each employee
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const employeesWithStatus = await Promise.all(
            employees.map(async (emp) => {
                const attendance = await Attendance.findOne({
                    userId: emp._id,
                    date: {
                        $gte: today,
                        $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
                    }
                });

                const onLeave = await Leave.findOne({
                    userId: emp._id,
                    status: 'Approved',
                    startDate: { $lte: today },
                    endDate: { $gte: today }
                });

                return {
                    ...emp.toJSON(),
                    todayStatus: onLeave ? 'On Leave' : (attendance?.status || 'Not Checked In')
                };
            })
        );

        res.json({
            success: true,
            count: employees.length,
            data: employeesWithStatus
        });
    } catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching employees'
        });
    }
});

// @route   GET /api/admin/employees/:id
// @desc    Get single employee
// @access  Admin
router.get('/employees/:id', async (req, res) => {
    try {
        const employee = await User.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            data: employee
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching employee'
        });
    }
});

// @route   PUT /api/admin/employees/:id
// @desc    Update employee (full access)
// @access  Admin
router.put('/employees/:id', async (req, res) => {
    try {
        const { profile, leaveBalance, isActive, role } = req.body;

        const updateData = {};

        if (profile) {
            Object.keys(profile).forEach(key => {
                if (typeof profile[key] === 'object') {
                    Object.keys(profile[key]).forEach(subKey => {
                        updateData[`profile.${key}.${subKey}`] = profile[key][subKey];
                    });
                } else {
                    updateData[`profile.${key}`] = profile[key];
                }
            });
        }

        if (leaveBalance) {
            Object.keys(leaveBalance).forEach(key => {
                updateData[`leaveBalance.${key}`] = leaveBalance[key];
            });
        }

        if (isActive !== undefined) {
            updateData.isActive = isActive;
        }

        if (role) {
            updateData.role = role;
        }

        const employee = await User.findByIdAndUpdate(
            req.params.id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            message: 'Employee updated successfully',
            data: employee
        });
    } catch (error) {
        console.error('Update employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating employee'
        });
    }
});

// @route   PUT /api/admin/payroll/:id
// @desc    Update employee salary structure
// @access  Admin
router.put('/payroll/:id', async (req, res) => {
    try {
        const { baseSalary, hra, allowances, deductions } = req.body;

        const employee = await User.findByIdAndUpdate(
            req.params.id,
            {
                $set: {
                    'profile.salaryStructure.baseSalary': baseSalary || 0,
                    'profile.salaryStructure.hra': hra || 0,
                    'profile.salaryStructure.allowances': allowances || 0,
                    'profile.salaryStructure.deductions': deductions || 0
                }
            },
            { new: true }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            message: 'Payroll updated successfully',
            data: employee.profile.salaryStructure
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating payroll'
        });
    }
});

// @route   GET /api/admin/leaves
// @desc    Get all leave requests
// @access  Admin
router.get('/leaves', async (req, res) => {
    try {
        const { status } = req.query;

        let query = {};
        if (status) {
            query.status = status;
        }

        const leaves = await Leave.find(query)
            .populate('userId', 'profile.fullName employeeId email profile.jobDetails')
            .populate('reviewedBy', 'profile.fullName')
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: leaves.length,
            data: leaves
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching leaves'
        });
    }
});

// @route   PUT /api/admin/leave/:id
// @desc    Approve/Reject leave request
// @access  Admin
router.put('/leave/:id', async (req, res) => {
    try {
        const { status, adminComments } = req.body;

        if (!['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Status must be Approved or Rejected'
            });
        }

        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found'
            });
        }

        if (leave.status !== 'Pending') {
            return res.status(400).json({
                success: false,
                message: 'This leave request has already been processed'
            });
        }

        leave.status = status;
        leave.adminComments = adminComments || '';
        leave.reviewedBy = req.user._id;
        leave.reviewedAt = new Date();

        await leave.save();

        // If approved, deduct from leave balance
        if (status === 'Approved') {
            const leaveTypeKey = leave.leaveType.toLowerCase();
            await User.findByIdAndUpdate(leave.userId, {
                $inc: { [`leaveBalance.${leaveTypeKey}`]: -leave.totalDays }
            });

            // Mark attendance as Leave for those days
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);

            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                await Attendance.findOneAndUpdate(
                    { userId: leave.userId, date: new Date(d) },
                    { status: 'Leave' },
                    { upsert: true }
                );
            }
        }

        const populatedLeave = await Leave.findById(leave._id)
            .populate('userId', 'profile.fullName employeeId')
            .populate('reviewedBy', 'profile.fullName');

        res.json({
            success: true,
            message: `Leave request ${status.toLowerCase()} successfully`,
            data: populatedLeave
        });
    } catch (error) {
        console.error('Leave approval error:', error);
        res.status(500).json({
            success: false,
            message: 'Error processing leave request'
        });
    }
});

// @route   GET /api/admin/stats
// @desc    Get admin dashboard stats
// @access  Admin
router.get('/stats', async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const totalEmployees = await User.countDocuments({ role: 'Employee' });
        const activeEmployees = await User.countDocuments({ role: 'Employee', isActive: true });

        // Today's attendance
        const presentToday = await Attendance.countDocuments({
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            },
            status: 'Present'
        });

        // On leave today
        const onLeaveToday = await Leave.countDocuments({
            status: 'Approved',
            startDate: { $lte: today },
            endDate: { $gte: today }
        });

        // Pending requests
        const pendingLeaves = await Leave.countDocuments({ status: 'Pending' });

        // Recent leaves
        const recentLeaves = await Leave.find({ status: 'Pending' })
            .populate('userId', 'profile.fullName employeeId profile.jobDetails')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            success: true,
            data: {
                totalEmployees,
                activeEmployees,
                presentToday,
                onLeaveToday,
                pendingLeaves,
                recentLeaves
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching stats'
        });
    }
});

module.exports = router;
