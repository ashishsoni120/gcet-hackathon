const express = require('express');
const router = express.Router();
const Attendance = require('../models/Attendance');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/attendance/check-in
// @desc    Check in for the day
// @access  Private
router.post('/check-in', async (req, res) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Check if already checked in
        let attendance = await Attendance.findOne({
            userId,
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        if (attendance && attendance.checkInTime) {
            return res.status(400).json({
                success: false,
                message: 'You have already checked in today',
                data: attendance
            });
        }

        if (attendance) {
            // Update existing record
            attendance.checkInTime = new Date();
            attendance.status = 'Present';
            await attendance.save();
        } else {
            // Create new attendance record
            attendance = await Attendance.create({
                userId,
                date: today,
                checkInTime: new Date(),
                status: 'Present'
            });
        }

        res.json({
            success: true,
            message: 'Checked in successfully',
            data: attendance
        });
    } catch (error) {
        console.error('Check-in error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-in'
        });
    }
});

// @route   POST /api/attendance/check-out
// @desc    Check out for the day
// @access  Private
router.post('/check-out', async (req, res) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({
            userId,
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        if (!attendance || !attendance.checkInTime) {
            return res.status(400).json({
                success: false,
                message: 'You need to check in first'
            });
        }

        if (attendance.checkOutTime) {
            return res.status(400).json({
                success: false,
                message: 'You have already checked out today',
                data: attendance
            });
        }

        attendance.checkOutTime = new Date();
        await attendance.save();

        res.json({
            success: true,
            message: 'Checked out successfully',
            data: attendance
        });
    } catch (error) {
        console.error('Check-out error:', error);
        res.status(500).json({
            success: false,
            message: 'Error during check-out'
        });
    }
});

// @route   GET /api/attendance/today
// @desc    Get today's attendance
// @access  Private
router.get('/today', async (req, res) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const attendance = await Attendance.findOne({
            userId,
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        res.json({
            success: true,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance'
        });
    }
});

// @route   GET /api/attendance/history
// @desc    Get attendance history
// @access  Private
router.get('/history', async (req, res) => {
    try {
        const userId = req.user._id;
        const { month, year } = req.query;

        let startDate, endDate;

        if (month && year) {
            startDate = new Date(year, month - 1, 1);
            endDate = new Date(year, month, 0);
        } else {
            // Default to current month
            const now = new Date();
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        }

        const attendance = await Attendance.find({
            userId,
            date: { $gte: startDate, $lte: endDate }
        }).sort({ date: 1 });

        // Calculate stats
        const stats = {
            present: attendance.filter(a => a.status === 'Present').length,
            absent: attendance.filter(a => a.status === 'Absent').length,
            halfDay: attendance.filter(a => a.status === 'Half-day').length,
            leave: attendance.filter(a => a.status === 'Leave').length,
            totalWorkHours: attendance.reduce((sum, a) => sum + (a.workHours || 0), 0)
        };

        res.json({
            success: true,
            data: {
                records: attendance,
                stats,
                period: {
                    start: startDate,
                    end: endDate
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance history'
        });
    }
});

// @route   GET /api/attendance/all
// @desc    Get all employees attendance (Admin)
// @access  Admin
router.get('/all', adminOnly, async (req, res) => {
    try {
        const { date } = req.query;

        let queryDate = date ? new Date(date) : new Date();
        queryDate.setHours(0, 0, 0, 0);

        const attendance = await Attendance.find({
            date: {
                $gte: queryDate,
                $lt: new Date(queryDate.getTime() + 24 * 60 * 60 * 1000)
            }
        }).populate('userId', 'profile.fullName employeeId profile.jobDetails');

        res.json({
            success: true,
            date: queryDate,
            count: attendance.length,
            data: attendance
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching attendance'
        });
    }
});

module.exports = router;
