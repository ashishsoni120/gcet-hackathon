import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

// Motivational quotes for daily inspiration
const quotes = [
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
    { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
    { text: "Quality is not an act, it is a habit.", author: "Aristotle" },
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "Your time is limited, don't waste it living someone else's life.", author: "Steve Jobs" },
];

export default function Dashboard() {
    const { user, isAdmin } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (user) {
            // Redirect admin to admin dashboard if needed
        }
    }, [user, isAdmin, router]);

    return isAdmin ? <AdminDashboard /> : <EmployeeDashboard />;
}

function EmployeeDashboard() {
    const { user } = useAuth();
    const { success, error } = useToast();
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [checkingIn, setCheckingIn] = useState(false);
    const [showConfetti, setShowConfetti] = useState(false);
    const [streak, setStreak] = useState(0);
    const [dailyQuote, setDailyQuote] = useState(null);

    useEffect(() => {
        fetchDashboardData();
        // Get daily quote based on date
        const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        setDailyQuote(quotes[dayOfYear % quotes.length]);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await api.get('/employee/dashboard');
            if (response.data.success) {
                setDashboardData(response.data.data);
                // Calculate streak from recent attendance
                const presentDays = response.data.data.recentAttendance?.filter(a => a.status === 'Present').length || 0;
                setStreak(presentDays);
            }
        } catch (err) {
            console.error('Dashboard fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const triggerConfetti = useCallback(() => {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 3000);
    }, []);

    const handleCheckIn = async () => {
        setCheckingIn(true);
        try {
            const response = await api.post('/attendance/check-in', {});
            if (response.data.success) {
                success('🎉 Checked in successfully! Have a great day!');
                triggerConfetti();
                fetchDashboardData();
            } else {
                error(response.data.message);
            }
        } catch (err) {
            error(err.response?.data?.message || 'Check-in failed');
        } finally {
            setCheckingIn(false);
        }
    };

    const handleCheckOut = async () => {
        setCheckingIn(true);
        try {
            const response = await api.post('/attendance/check-out', {});
            if (response.data.success) {
                success('👋 Checked out! See you tomorrow!');
                fetchDashboardData();
            } else {
                error(response.data.message);
            }
        } catch (err) {
            error(err.response?.data?.message || 'Check-out failed');
        } finally {
            setCheckingIn(false);
        }
    };

    const formatTime = (dateString) => {
        if (!dateString) return '--:--';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return { text: 'Good Morning', emoji: '🌅' };
        if (hour < 17) return { text: 'Good Afternoon', emoji: '☀️' };
        return { text: 'Good Evening', emoji: '🌙' };
    };

    const getCurrentTime = () => {
        return new Date().toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
    };

    const [currentTime, setCurrentTime] = useState(getCurrentTime());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(getCurrentTime());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    if (loading) {
        return (
            <Layout title="Dashboard">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    const today = dashboardData?.todayAttendance;
    const isCheckedIn = today?.checkInTime && !today?.checkOutTime;
    const isCheckedOut = today?.checkOutTime;
    const greeting = getGreeting();

    // Calculate leave balance percentage
    const paidLeavePercent = ((dashboardData?.leaveBalance?.paid || 0) / 12) * 100;
    const sickLeavePercent = ((dashboardData?.leaveBalance?.sick || 0) / 6) * 100;

    return (
        <Layout title="Dashboard">
            {/* Confetti Effect */}
            {showConfetti && <ConfettiEffect />}

            {/* Welcome Section with Live Clock */}
            <div className="welcome-hero animate-fadeInUp">
                <div className="welcome-content">
                    <div className="welcome-emoji">{greeting.emoji}</div>
                    <div className="welcome-text">
                        <h2>{greeting.text}, {user?.profile?.fullName?.split(' ')[0] || 'User'}!</h2>
                        <p>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                </div>
                <div className="live-clock">
                    <div className="clock-time">{currentTime}</div>
                    <div className="clock-label">Current Time</div>
                </div>
            </div>

            {/* Motivational Quote */}
            {dailyQuote && (
                <div className="quote-card animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    <div className="quote-icon">💡</div>
                    <div className="quote-content">
                        <p className="quote-text">"{dailyQuote.text}"</p>
                        <span className="quote-author">— {dailyQuote.author}</span>
                    </div>
                </div>
            )}

            {/* Quick Stats with Progress Rings */}
            <div className="grid grid-4 gap-5 mb-6">
                {/* Attendance Streak */}
                <div className="stat-card streak-card animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    <div className="streak-flame">🔥</div>
                    <div className="stat-card-value">{streak}</div>
                    <div className="stat-card-label">Day Streak</div>
                    <div className="streak-bar">
                        <div className="streak-fill" style={{ width: `${Math.min(streak * 14, 100)}%` }}></div>
                    </div>
                </div>

                {/* Days Present with Ring */}
                <div className="stat-card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="progress-ring-container">
                        <svg className="progress-ring" viewBox="0 0 100 100">
                            <circle className="progress-ring-bg" cx="50" cy="50" r="40" />
                            <circle
                                className="progress-ring-fill primary"
                                cx="50" cy="50" r="40"
                                style={{ strokeDashoffset: 251 - (251 * (dashboardData?.monthlyStats?.daysPresent || 0) / 22) }}
                            />
                        </svg>
                        <div className="progress-ring-text">{dashboardData?.monthlyStats?.daysPresent || 0}</div>
                    </div>
                    <div className="stat-card-label mt-2">Days Present</div>
                </div>

                {/* Paid Leave Balance */}
                <div className="stat-card animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="progress-ring-container">
                        <svg className="progress-ring" viewBox="0 0 100 100">
                            <circle className="progress-ring-bg" cx="50" cy="50" r="40" />
                            <circle
                                className="progress-ring-fill success"
                                cx="50" cy="50" r="40"
                                style={{ strokeDashoffset: 251 - (251 * paidLeavePercent / 100) }}
                            />
                        </svg>
                        <div className="progress-ring-text">{dashboardData?.leaveBalance?.paid || 0}</div>
                    </div>
                    <div className="stat-card-label mt-2">Paid Leaves</div>
                </div>

                {/* Sick Leave Balance */}
                <div className="stat-card animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="progress-ring-container">
                        <svg className="progress-ring" viewBox="0 0 100 100">
                            <circle className="progress-ring-bg" cx="50" cy="50" r="40" />
                            <circle
                                className="progress-ring-fill warning"
                                cx="50" cy="50" r="40"
                                style={{ strokeDashoffset: 251 - (251 * sickLeavePercent / 100) }}
                            />
                        </svg>
                        <div className="progress-ring-text">{dashboardData?.leaveBalance?.sick || 0}</div>
                    </div>
                    <div className="stat-card-label mt-2">Sick Leaves</div>
                </div>
            </div>

            <div className="grid grid-2 gap-5">
                {/* Check In/Out Card - Enhanced */}
                <div className="card attendance-card animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="card-header">
                        <h3 className="card-title">Today's Attendance</h3>
                        <span className={`status-pill ${isCheckedOut ? 'completed' : isCheckedIn ? 'working' : 'pending'}`}>
                            <span className="status-dot"></span>
                            {isCheckedOut ? 'Completed' : isCheckedIn ? 'Working' : 'Not Started'}
                        </span>
                    </div>

                    <div className="attendance-visual">
                        <div className="attendance-timeline">
                            <div className={`timeline-point ${today?.checkInTime ? 'active' : ''}`}>
                                <div className="point-icon">🌅</div>
                                <div className="point-time">{formatTime(today?.checkInTime)}</div>
                                <div className="point-label">Check In</div>
                            </div>
                            <div className={`timeline-line ${isCheckedIn || isCheckedOut ? 'active' : ''}`}></div>
                            <div className={`timeline-point ${today?.checkOutTime ? 'active' : ''}`}>
                                <div className="point-icon">🌙</div>
                                <div className="point-time">{formatTime(today?.checkOutTime)}</div>
                                <div className="point-label">Check Out</div>
                            </div>
                        </div>
                    </div>

                    {!isCheckedIn && !isCheckedOut && (
                        <button
                            className="btn btn-checkin btn-lg w-full"
                            onClick={handleCheckIn}
                            disabled={checkingIn}
                        >
                            <span className="btn-icon-left">👆</span>
                            {checkingIn ? 'Processing...' : 'Punch In'}
                        </button>
                    )}

                    {isCheckedIn && !isCheckedOut && (
                        <button
                            className="btn btn-checkout btn-lg w-full"
                            onClick={handleCheckOut}
                            disabled={checkingIn}
                        >
                            <span className="btn-icon-left">👋</span>
                            {checkingIn ? 'Processing...' : 'Punch Out'}
                        </button>
                    )}

                    {isCheckedOut && (
                        <div className="work-complete">
                            <div className="complete-icon">✨</div>
                            <div className="complete-text">
                                <span className="complete-title">Great work today!</span>
                                <span className="complete-hours">{today?.workHours?.toFixed(1) || 0} hours logged</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Recent Activity Card - Enhanced */}
                <div className="card animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="card-header">
                        <h3 className="card-title">Recent Activity</h3>
                        <span className="badge badge-neutral">Last 7 days</span>
                    </div>

                    <div className="activity-feed">
                        {dashboardData?.recentAttendance?.length > 0 ? (
                            dashboardData.recentAttendance.slice(0, 5).map((record, index) => (
                                <div key={index} className="activity-item" style={{ animationDelay: `${index * 0.1}s` }}>
                                    <div className={`activity-indicator ${record.status.toLowerCase().replace('-', '')}`}></div>
                                    <div className="activity-content">
                                        <span className="activity-date">
                                            {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                                        </span>
                                        <span className="activity-hours">{record.workHours?.toFixed(1) || 0} hrs</span>
                                    </div>
                                    <span className={`badge badge-${record.status === 'Present' ? 'success' : record.status === 'Half-day' ? 'warning' : record.status === 'Leave' ? 'primary' : 'error'}`}>
                                        {record.status}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="empty-activity">
                                <span className="empty-icon">📅</span>
                                <p>No recent attendance records</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Quick Actions Floating Button */}
            <QuickActions />

            <style jsx>{`
        .welcome-hero {
          background: var(--premium-gradient);
          border-radius: var(--radius-xl);
          padding: 32px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
          position: relative;
          overflow: hidden;
        }
        
        .welcome-hero::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -10%;
          width: 300px;
          height: 300px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
        }
        
        .welcome-content {
          display: flex;
          align-items: center;
          gap: 20px;
          z-index: 1;
        }
        
        .welcome-emoji {
          font-size: 3rem;
          animation: bounce 2s infinite;
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .welcome-text h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: white;
          margin-bottom: 4px;
        }
        
        .welcome-text p {
          color: rgba(255, 255, 255, 0.8);
        }
        
        .live-clock {
          text-align: right;
          z-index: 1;
        }
        
        .clock-time {
          font-size: 2rem;
          font-weight: 700;
          font-family: 'Courier New', monospace;
          letter-spacing: 2px;
        }
        
        .clock-label {
          font-size: 0.875rem;
          opacity: 0.8;
        }
        
        .quote-card {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-radius: var(--radius-lg);
          padding: 20px 24px;
          display: flex;
          align-items: center;
          gap: 16px;
          margin-bottom: 24px;
          border-left: 4px solid #f59e0b;
        }
        
        .quote-icon {
          font-size: 2rem;
        }
        
        .quote-text {
          font-style: italic;
          color: #92400e;
          font-size: 0.9375rem;
          margin-bottom: 4px;
        }
        
        .quote-author {
          font-size: 0.8125rem;
          color: #b45309;
          font-weight: 600;
        }
        
        .streak-card {
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border-top: 4px solid #ef4444;
        }
        
        .streak-card::before {
          display: none;
        }
        
        .streak-flame {
          font-size: 2.5rem;
          animation: flame 0.5s ease-in-out infinite alternate;
        }
        
        @keyframes flame {
          from { transform: scale(1) rotate(-5deg); }
          to { transform: scale(1.1) rotate(5deg); }
        }
        
        .streak-bar {
          width: 100%;
          height: 6px;
          background: rgba(239, 68, 68, 0.2);
          border-radius: 3px;
          margin-top: 12px;
          overflow: hidden;
        }
        
        .streak-fill {
          height: 100%;
          background: #ef4444;
          border-radius: 3px;
          transition: width 0.5s ease;
        }
        
        .progress-ring-container {
          position: relative;
          width: 80px;
          height: 80px;
          margin: 0 auto;
        }
        
        .progress-ring {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }
        
        .progress-ring-bg {
          fill: none;
          stroke: var(--gray-200);
          stroke-width: 8;
        }
        
        .progress-ring-fill {
          fill: none;
          stroke-width: 8;
          stroke-linecap: round;
          stroke-dasharray: 251;
          transition: stroke-dashoffset 0.5s ease;
        }
        
        .progress-ring-fill.primary {
          stroke: var(--primary-500);
        }
        
        .progress-ring-fill.success {
          stroke: var(--success);
        }
        
        .progress-ring-fill.warning {
          stroke: var(--warning);
        }
        
        .progress-ring-text {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        
        .status-pill {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: var(--radius-full);
          font-size: 0.8125rem;
          font-weight: 600;
        }
        
        .status-pill.pending {
          background: var(--gray-100);
          color: var(--gray-600);
        }
        
        .status-pill.working {
          background: #dcfce7;
          color: #166534;
        }
        
        .status-pill.completed {
          background: #dbeafe;
          color: #1d4ed8;
        }
        
        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          animation: pulse 2s infinite;
        }
        
        .attendance-visual {
          padding: 24px 0;
        }
        
        .attendance-timeline {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0;
        }
        
        .timeline-point {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          opacity: 0.4;
          transition: all 0.3s ease;
        }
        
        .timeline-point.active {
          opacity: 1;
        }
        
        .point-icon {
          font-size: 2rem;
        }
        
        .point-time {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        
        .point-label {
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
        }
        
        .timeline-line {
          width: 100px;
          height: 3px;
          background: var(--gray-200);
          margin: 0 24px;
          border-radius: 2px;
          position: relative;
          overflow: hidden;
        }
        
        .timeline-line.active::after {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          height: 100%;
          width: 100%;
          background: var(--ocean-gradient);
          animation: timeline-progress 2s ease-in-out infinite;
        }
        
        @keyframes timeline-progress {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(0); }
          100% { transform: translateX(100%); }
        }
        
        .btn-checkin {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          box-shadow: 0 4px 20px rgba(16, 185, 129, 0.4);
          font-size: 1.125rem;
          padding: 18px 32px;
        }
        
        .btn-checkin:hover:not(:disabled) {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 8px 30px rgba(16, 185, 129, 0.5);
        }
        
        .btn-checkout {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          box-shadow: 0 4px 20px rgba(245, 158, 11, 0.4);
          font-size: 1.125rem;
          padding: 18px 32px;
        }
        
        .btn-checkout:hover:not(:disabled) {
          transform: translateY(-3px) scale(1.02);
          box-shadow: 0 8px 30px rgba(245, 158, 11, 0.5);
        }
        
        .btn-icon-left {
          margin-right: 8px;
          font-size: 1.25rem;
        }
        
        .work-complete {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 20px;
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          border-radius: var(--radius-lg);
          border: 2px solid #10b981;
        }
        
        .complete-icon {
          font-size: 2.5rem;
          animation: sparkle 1s ease-in-out infinite;
        }
        
        @keyframes sparkle {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.2) rotate(10deg); }
        }
        
        .complete-text {
          display: flex;
          flex-direction: column;
        }
        
        .complete-title {
          font-size: 1.125rem;
          font-weight: 700;
          color: #047857;
        }
        
        .complete-hours {
          font-size: 0.875rem;
          color: #059669;
        }
        
        .activity-feed {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .activity-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: var(--gray-50);
          border-radius: var(--radius-md);
          animation: slideIn 0.3s ease forwards;
          opacity: 0;
        }
        
        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .activity-indicator {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }
        
        .activity-indicator.present {
          background: var(--success);
          box-shadow: 0 0 8px rgba(16, 185, 129, 0.5);
        }
        
        .activity-indicator.absent {
          background: var(--error);
        }
        
        .activity-indicator.halfday {
          background: var(--warning);
        }
        
        .activity-indicator.leave {
          background: var(--primary-500);
        }
        
        .activity-content {
          flex: 1;
          display: flex;
          justify-content: space-between;
        }
        
        .activity-date {
          font-weight: 500;
          color: var(--text-primary);
        }
        
        .activity-hours {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .empty-activity {
          text-align: center;
          padding: 40px 20px;
          color: var(--text-muted);
        }
        
        .empty-icon {
          font-size: 3rem;
          display: block;
          margin-bottom: 12px;
        }
        
        @media (max-width: 768px) {
          .welcome-hero {
            flex-direction: column;
            text-align: center;
            gap: 20px;
            padding: 24px;
          }
          
          .welcome-content {
            flex-direction: column;
            gap: 12px;
          }
          
          .welcome-emoji {
            font-size: 2.5rem;
          }
          
          .welcome-text h2 {
            font-size: 1.5rem;
          }
          
          .live-clock {
            text-align: center;
          }
          
          .clock-time {
            font-size: 1.5rem;
          }
          
          .quote-card {
            flex-direction: column;
            text-align: center;
          }
          
          .timeline-line {
            width: 60px;
            margin: 0 12px;
          }
          
          .point-time {
            font-size: 1rem;
          }
        }
      `}</style>
        </Layout>
    );
}

// Confetti Effect Component
function ConfettiEffect() {
    const colors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
    const confetti = Array.from({ length: 50 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        delay: Math.random() * 0.5,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4,
    }));

    return (
        <div className="confetti-container">
            {confetti.map((piece) => (
                <div
                    key={piece.id}
                    className="confetti-piece"
                    style={{
                        left: `${piece.left}%`,
                        animationDelay: `${piece.delay}s`,
                        backgroundColor: piece.color,
                        width: piece.size,
                        height: piece.size,
                    }}
                />
            ))}
            <style jsx>{`
        .confetti-container {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          pointer-events: none;
          z-index: 9999;
          overflow: hidden;
        }
        
        .confetti-piece {
          position: absolute;
          top: -10px;
          border-radius: 2px;
          animation: confetti-fall 3s ease-in-out forwards;
        }
        
        @keyframes confetti-fall {
          0% {
            transform: translateY(0) rotate(0deg);
            opacity: 1;
          }
          100% {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
          }
        }
      `}</style>
        </div>
    );
}

// Quick Actions Floating Button
function QuickActions() {
    const [isOpen, setIsOpen] = useState(false);
    const router = useRouter();

    const actions = [
        { icon: '📅', label: 'Attendance', href: '/attendance' },
        { icon: '🏖️', label: 'Apply Leave', href: '/leaves' },
        { icon: '👤', label: 'Profile', href: '/profile' },
    ];

    return (
        <div className="quick-actions">
            <div className={`actions-menu ${isOpen ? 'open' : ''}`}>
                {actions.map((action, index) => (
                    <button
                        key={action.label}
                        className="action-item"
                        style={{ transitionDelay: `${index * 0.05}s` }}
                        onClick={() => {
                            router.push(action.href);
                            setIsOpen(false);
                        }}
                    >
                        <span className="action-icon">{action.icon}</span>
                        <span className="action-label">{action.label}</span>
                    </button>
                ))}
            </div>
            <button
                className={`fab-button ${isOpen ? 'open' : ''}`}
                onClick={() => setIsOpen(!isOpen)}
            >
                <span className="fab-icon">{isOpen ? '✕' : '⚡'}</span>
            </button>

            <style jsx>{`
        .quick-actions {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 100;
        }
        
        .fab-button {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          border: none;
          background: var(--premium-gradient);
          color: white;
          font-size: 1.5rem;
          cursor: pointer;
          box-shadow: 0 4px 20px rgba(102, 126, 234, 0.4);
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .fab-button:hover {
          transform: scale(1.1);
          box-shadow: 0 6px 30px rgba(102, 126, 234, 0.5);
        }
        
        .fab-button.open {
          transform: rotate(180deg);
        }
        
        .fab-icon {
          transition: transform 0.3s ease;
        }
        
        .actions-menu {
          position: absolute;
          bottom: 70px;
          right: 0;
          display: flex;
          flex-direction: column;
          gap: 8px;
          opacity: 0;
          visibility: hidden;
          transform: translateY(10px);
          transition: all 0.3s ease;
        }
        
        .actions-menu.open {
          opacity: 1;
          visibility: visible;
          transform: translateY(0);
        }
        
        .action-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 20px;
          background: white;
          border: none;
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-lg);
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.2s ease;
          font-family: inherit;
          font-size: 0.9375rem;
        }
        
        .action-item:hover {
          transform: translateX(-5px);
          box-shadow: var(--shadow-xl);
        }
        
        .action-icon {
          font-size: 1.25rem;
        }
        
        .action-label {
          font-weight: 500;
          color: var(--text-primary);
        }
      `}</style>
        </div>
    );
}

function AdminDashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const { success, error } = useToast();
    const router = useRouter();

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            const response = await api.get('/admin/stats');
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (err) {
            console.error('Stats fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLeaveAction = async (leaveId, status) => {
        try {
            const response = await api.put(`/admin/leave/${leaveId}`, { status });
            if (response.data.success) {
                success(`Leave ${status.toLowerCase()} successfully`);
                fetchStats();
            }
        } catch (err) {
            error(err.response?.data?.message || 'Action failed');
        }
    };

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return { text: 'Good Morning', emoji: '🌅' };
        if (hour < 17) return { text: 'Good Afternoon', emoji: '☀️' };
        return { text: 'Good Evening', emoji: '🌙' };
    };

    if (loading) {
        return (
            <Layout title="Admin Dashboard">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    const greeting = getGreeting();

    // Calculate percentages for visual
    const presentPercent = stats?.totalEmployees ? (stats.presentToday / stats.totalEmployees) * 100 : 0;

    return (
        <Layout title="Admin Dashboard">
            {/* Welcome Section */}
            <div className="welcome-hero animate-fadeInUp">
                <div className="welcome-content">
                    <div className="welcome-emoji">{greeting.emoji}</div>
                    <div className="welcome-text">
                        <h2>{greeting.text}, {user?.profile?.fullName?.split(' ')[0] || 'Admin'}!</h2>
                        <p>Here's what's happening in your organization today</p>
                    </div>
                </div>
                <div className="admin-quick-stats">
                    <div className="quick-stat">
                        <span className="quick-stat-value">{stats?.totalEmployees || 0}</span>
                        <span className="quick-stat-label">Team Members</span>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-4 gap-5 mb-6">
                <div className="stat-card stat-card-gradient primary animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    <div className="stat-emoji">👥</div>
                    <div className="stat-card-value">{stats?.totalEmployees || 0}</div>
                    <div className="stat-card-label">Total Employees</div>
                </div>

                <div className="stat-card stat-card-gradient success animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="stat-emoji">✅</div>
                    <div className="stat-card-value">{stats?.presentToday || 0}</div>
                    <div className="stat-card-label">Present Today</div>
                    <div className="mini-progress">
                        <div className="mini-progress-fill" style={{ width: `${presentPercent}%` }}></div>
                    </div>
                </div>

                <div className="stat-card stat-card-gradient warning animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="stat-emoji">🏖️</div>
                    <div className="stat-card-value">{stats?.onLeaveToday || 0}</div>
                    <div className="stat-card-label">On Leave Today</div>
                </div>

                <div className="stat-card stat-card-gradient error animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="stat-emoji">⏳</div>
                    <div className="stat-card-value">{stats?.pendingLeaves || 0}</div>
                    <div className="stat-card-label">Pending Requests</div>
                    {stats?.pendingLeaves > 0 && <div className="attention-badge">Action Needed</div>}
                </div>
            </div>

            {/* Pending Leave Requests */}
            <div className="card animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                <div className="card-header">
                    <h3 className="card-title">🔔 Pending Leave Requests</h3>
                    <button className="btn btn-secondary btn-sm" onClick={() => router.push('/admin/leaves')}>
                        View All
                    </button>
                </div>

                {stats?.recentLeaves?.length > 0 ? (
                    <div className="leave-requests-grid">
                        {stats.recentLeaves.map((leave) => (
                            <div key={leave._id} className="leave-request-card">
                                <div className="request-header">
                                    <div className="request-avatar">
                                        {leave.userId?.profile?.fullName?.charAt(0) || 'U'}
                                    </div>
                                    <div className="request-info">
                                        <h4>{leave.userId?.profile?.fullName}</h4>
                                        <p>{leave.userId?.profile?.jobDetails?.department || 'N/A'}</p>
                                    </div>
                                    <span className="badge badge-primary">{leave.leaveType}</span>
                                </div>
                                <div className="request-details">
                                    <div className="request-dates">
                                        📅 {new Date(leave.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        {' → '}
                                        {new Date(leave.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        <span className="days-count">({leave.totalDays} days)</span>
                                    </div>
                                    <p className="request-reason">{leave.reason}</p>
                                </div>
                                <div className="request-actions">
                                    <button
                                        className="btn btn-success btn-sm"
                                        onClick={() => handleLeaveAction(leave._id, 'Approved')}
                                    >
                                        ✓ Approve
                                    </button>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => handleLeaveAction(leave._id, 'Rejected')}
                                    >
                                        ✕ Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-requests">
                        <span className="empty-icon">🎉</span>
                        <p>No pending leave requests</p>
                        <span className="empty-subtext">All caught up!</span>
                    </div>
                )}
            </div>

            <style jsx>{`
        .welcome-hero {
          background: var(--premium-gradient);
          border-radius: var(--radius-xl);
          padding: 32px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
          position: relative;
          overflow: hidden;
        }
        
        .welcome-hero::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -10%;
          width: 300px;
          height: 300px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
        }
        
        .welcome-content {
          display: flex;
          align-items: center;
          gap: 20px;
          z-index: 1;
        }
        
        .welcome-emoji {
          font-size: 3rem;
          animation: bounce 2s infinite;
        }
        
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        .welcome-text h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: white;
          margin-bottom: 4px;
        }
        
        .welcome-text p {
          color: rgba(255, 255, 255, 0.8);
        }
        
        .admin-quick-stats {
          z-index: 1;
        }
        
        .quick-stat {
          text-align: center;
          background: rgba(255, 255, 255, 0.15);
          padding: 16px 24px;
          border-radius: var(--radius-lg);
          backdrop-filter: blur(10px);
        }
        
        .quick-stat-value {
          display: block;
          font-size: 2rem;
          font-weight: 800;
        }
        
        .quick-stat-label {
          font-size: 0.8125rem;
          opacity: 0.9;
        }
        
        .stat-card-gradient {
          position: relative;
          overflow: hidden;
        }
        
        .stat-card-gradient::before {
          display: none;
        }
        
        .stat-card-gradient.primary {
          background: linear-gradient(135deg, #e0f2fe 0%, #bae6fd 100%);
          border-left: 4px solid var(--primary-500);
        }
        
        .stat-card-gradient.success {
          background: linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%);
          border-left: 4px solid var(--success);
        }
        
        .stat-card-gradient.warning {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-left: 4px solid var(--warning);
        }
        
        .stat-card-gradient.error {
          background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
          border-left: 4px solid var(--error);
        }
        
        .stat-emoji {
          font-size: 2.5rem;
          margin-bottom: 12px;
        }
        
        .mini-progress {
          width: 100%;
          height: 4px;
          background: rgba(0, 0, 0, 0.1);
          border-radius: 2px;
          margin-top: 12px;
          overflow: hidden;
        }
        
        .mini-progress-fill {
          height: 100%;
          background: var(--success);
          border-radius: 2px;
        }
        
        .attention-badge {
          position: absolute;
          top: 12px;
          right: 12px;
          background: var(--error);
          color: white;
          font-size: 0.625rem;
          padding: 4px 8px;
          border-radius: var(--radius-full);
          text-transform: uppercase;
          font-weight: 700;
          animation: pulse 2s infinite;
        }
        
        .leave-requests-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
          gap: 16px;
        }
        
        .leave-request-card {
          background: var(--gray-50);
          border-radius: var(--radius-lg);
          padding: 20px;
          transition: all 0.3s ease;
        }
        
        .leave-request-card:hover {
          background: white;
          box-shadow: var(--shadow-md);
        }
        
        .request-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 16px;
        }
        
        .request-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 1.125rem;
        }
        
        .request-info {
          flex: 1;
        }
        
        .request-info h4 {
          font-weight: 600;
          margin-bottom: 2px;
        }
        
        .request-info p {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .request-details {
          margin-bottom: 16px;
        }
        
        .request-dates {
          font-size: 0.875rem;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        
        .days-count {
          color: var(--text-primary);
          font-weight: 600;
        }
        
        .request-reason {
          font-size: 0.875rem;
          color: var(--text-primary);
          background: white;
          padding: 8px 12px;
          border-radius: var(--radius-md);
          border-left: 3px solid var(--primary-300);
        }
        
        .request-actions {
          display: flex;
          gap: 8px;
        }
        
        .request-actions .btn {
          flex: 1;
        }
        
        .empty-requests {
          text-align: center;
          padding: 48px 24px;
        }
        
        .empty-icon {
          font-size: 4rem;
          display: block;
          margin-bottom: 16px;
        }
        
        .empty-requests p {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .empty-subtext {
          color: var(--text-secondary);
        }
        
        @media (max-width: 768px) {
          .welcome-hero {
            flex-direction: column;
            text-align: center;
            gap: 20px;
            padding: 24px;
          }
          
          .welcome-content {
            flex-direction: column;
            gap: 12px;
          }
          
          .leave-requests-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </Layout>
    );
}
