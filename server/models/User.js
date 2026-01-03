const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        required: [true, 'Employee ID is required'],
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minlength: [6, 'Password must be at least 6 characters']
    },
    role: {
        type: String,
        enum: ['Employee', 'Admin'],
        default: 'Employee'
    },
    profile: {
        fullName: {
            type: String,
            required: [true, 'Full name is required'],
            trim: true
        },
        phone: {
            type: String,
            default: ''
        },
        address: {
            type: String,
            default: ''
        },
        profilePicture: {
            type: String,
            default: ''
        },
        jobDetails: {
            department: {
                type: String,
                default: 'General'
            },
            position: {
                type: String,
                default: 'Staff'
            },
            joiningDate: {
                type: Date,
                default: Date.now
            }
        },
        salaryStructure: {
            baseSalary: {
                type: Number,
                default: 0
            },
            hra: {
                type: Number,
                default: 0
            },
            allowances: {
                type: Number,
                default: 0
            },
            deductions: {
                type: Number,
                default: 0
            }
        },
        documents: [{
            name: String,
            url: String,
            uploadedAt: {
                type: Date,
                default: Date.now
            }
        }]
    },
    leaveBalance: {
        paid: {
            type: Number,
            default: 12
        },
        sick: {
            type: Number,
            default: 6
        },
        unpaid: {
            type: Number,
            default: 0
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isEmailVerified: {
        type: Boolean,
        default: true // For demo purposes, set to true
    }
}, {
    timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
    const obj = this.toObject();
    delete obj.password;
    return obj;
};

module.exports = mongoose.model('User', userSchema);
