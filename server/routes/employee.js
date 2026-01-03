const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const { protect } = require('../middleware/auth');

// All routes are protected
router.use(protect);

// @route   GET /api/employee/profile
// @desc    Get employee profile
// @access  Private
router.get('/profile', async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        res.json({
            success: true,
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching profile'
        });
    }
});

// @route   PUT /api/employee/profile
// @desc    Update employee profile (limited fields)
// @access  Private
router.put('/profile', async (req, res) => {
    try {
        const { phone, address, profilePicture } = req.body;

        const updateData = {
            'profile.phone': phone,
            'profile.address': address
        };

        if (profilePicture) {
            updateData['profile.profilePicture'] = profilePicture;
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        res.json({
            success: true,
            message: 'Profile updated successfully',
            data: user
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error updating profile'
        });
    }
});

// @route   GET /api/employee/dashboard
// @desc    Get dashboard stats
// @access  Private
router.get('/dashboard', async (req, res) => {
    try {
        const userId = req.user._id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get today's attendance
        const todayAttendance = await Attendance.findOne({
            userId,
            date: {
                $gte: today,
                $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000)
            }
        });

        // Get recent attendance (last 7 days)
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);

        const recentAttendance = await Attendance.find({
            userId,
            date: { $gte: weekAgo }
        }).sort({ date: -1 });

        // Get pending leaves
        const pendingLeaves = await Leave.find({
            userId,
            status: 'Pending'
        }).countDocuments();

        // Get leave balance
        const user = await User.findById(userId).select('leaveBalance profile');

        // Get upcoming holidays (static for demo)
        const holidays = [
            { name: 'Republic Day', date: '2026-01-26' },
            { name: 'Holi', date: '2026-03-14' },
            { name: 'Good Friday', date: '2026-04-03' }
        ];

        // Find next holiday
        const nextHoliday = holidays.find(h => new Date(h.date) > new Date());

        // Monthly stats
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const monthlyAttendance = await Attendance.find({
            userId,
            date: { $gte: monthStart },
            status: 'Present'
        }).countDocuments();

        res.json({
            success: true,
            data: {
                todayAttendance,
                recentAttendance,
                leaveBalance: user.leaveBalance,
                pendingLeaves,
                nextHoliday,
                monthlyStats: {
                    daysPresent: monthlyAttendance,
                    currentMonth: today.toLocaleString('default', { month: 'long' })
                },
                profile: user.profile
            }
        });
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching dashboard data'
        });
    }
});

// @route   POST /api/employee/document
// @desc    Upload a document
// @access  Private
router.post('/document', async (req, res) => {
    try {
        const { name, data, type } = req.body;

        if (!name || !data) {
            return res.status(400).json({
                success: false,
                message: 'Document name and data are required'
            });
        }

        const user = await User.findById(req.user._id);

        // Add document to user's documents array
        user.profile.documents.push({
            name,
            url: data, // In production, upload to cloud storage and store URL
            uploadedAt: new Date()
        });

        await user.save();

        res.json({
            success: true,
            message: 'Document uploaded successfully',
            data: user.profile.documents
        });
    } catch (error) {
        console.error('Document upload error:', error);
        res.status(500).json({
            success: false,
            message: 'Error uploading document'
        });
    }
});

// @route   DELETE /api/employee/document/:id
// @desc    Delete a document
// @access  Private
router.delete('/document/:id', async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        // Find and remove the document
        const docIndex = user.profile.documents.findIndex(
            doc => doc._id.toString() === req.params.id
        );

        if (docIndex === -1) {
            return res.status(404).json({
                success: false,
                message: 'Document not found'
            });
        }

        user.profile.documents.splice(docIndex, 1);
        await user.save();

        res.json({
            success: true,
            message: 'Document deleted successfully'
        });
    } catch (error) {
        console.error('Document delete error:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting document'
        });
    }
});

module.exports = router;
