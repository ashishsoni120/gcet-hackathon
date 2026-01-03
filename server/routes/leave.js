const express = require('express');
const router = express.Router();
const Leave = require('../models/Leave');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

router.use(protect);

// @route   POST /api/leave/apply
// @desc    Apply for leave
// @access  Private
router.post('/apply', async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        // Validation
        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);

        if (start > end) {
            return res.status(400).json({
                success: false,
                message: 'End date must be after start date'
            });
        }

        if (start < new Date().setHours(0, 0, 0, 0)) {
            return res.status(400).json({
                success: false,
                message: 'Cannot apply for leave in the past'
            });
        }

        // Check leave balance
        const user = await User.findById(req.user._id);
        const leaveTypeKey = leaveType.toLowerCase();
        const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;

        if (leaveType !== 'Unpaid' && user.leaveBalance[leaveTypeKey] < totalDays) {
            return res.status(400).json({
                success: false,
                message: `Insufficient ${leaveType} leave balance. You have ${user.leaveBalance[leaveTypeKey]} days remaining.`
            });
        }

        // Check for overlapping leaves
        const overlapping = await Leave.findOne({
            userId: req.user._id,
            status: { $ne: 'Rejected' },
            $or: [
                { startDate: { $lte: end }, endDate: { $gte: start } }
            ]
        });

        if (overlapping) {
            return res.status(400).json({
                success: false,
                message: 'You already have a leave request for this period'
            });
        }

        const leave = await Leave.create({
            userId: req.user._id,
            leaveType,
            startDate: start,
            endDate: end,
            reason,
            totalDays
        });

        res.status(201).json({
            success: true,
            message: 'Leave application submitted successfully',
            data: leave
        });
    } catch (error) {
        console.error('Leave application error:', error);
        res.status(500).json({
            success: false,
            message: 'Error submitting leave application'
        });
    }
});

// @route   GET /api/leave/my-leaves
// @desc    Get user's leave requests
// @access  Private
router.get('/my-leaves', async (req, res) => {
    try {
        const { status, year } = req.query;

        let query = { userId: req.user._id };

        if (status) {
            query.status = status;
        }

        if (year) {
            query.startDate = {
                $gte: new Date(year, 0, 1),
                $lte: new Date(year, 11, 31)
            };
        }

        const leaves = await Leave.find(query)
            .populate('reviewedBy', 'profile.fullName')
            .sort({ createdAt: -1 });

        // Get leave balance
        const user = await User.findById(req.user._id).select('leaveBalance');

        res.json({
            success: true,
            count: leaves.length,
            data: {
                leaves,
                balance: user.leaveBalance
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching leaves'
        });
    }
});

// @route   GET /api/leave/:id
// @desc    Get single leave request
// @access  Private
router.get('/:id', async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id)
            .populate('userId', 'profile.fullName employeeId')
            .populate('reviewedBy', 'profile.fullName');

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found'
            });
        }

        // Check ownership for non-admins
        if (req.user.role !== 'Admin' && leave.userId._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to view this leave request'
            });
        }

        res.json({
            success: true,
            data: leave
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching leave request'
        });
    }
});

// @route   DELETE /api/leave/:id
// @desc    Cancel leave request (only if pending)
// @access  Private
router.delete('/:id', async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id);

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave request not found'
            });
        }

        // Check ownership
        if (leave.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Not authorized to cancel this leave request'
            });
        }

        if (leave.status !== 'Pending') {
            return res.status(400).json({
                success: false,
                message: 'Can only cancel pending leave requests'
            });
        }

        await Leave.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: 'Leave request cancelled successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error cancelling leave request'
        });
    }
});

module.exports = router;
