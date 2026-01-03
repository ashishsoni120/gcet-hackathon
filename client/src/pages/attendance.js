import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import api from '@/utils/api';

export default function Attendance() {
    const [attendanceData, setAttendanceData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState(null);

    useEffect(() => {
        fetchAttendance();
    }, [currentMonth]);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const month = currentMonth.getMonth() + 1;
            const year = currentMonth.getFullYear();
            const response = await api.get(`/attendance/history?month=${month}&year=${year}`);
            if (response.data.success) {
                setAttendanceData(response.data.data);
            }
        } catch (err) {
            console.error('Attendance fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const navigateMonth = (direction) => {
        setCurrentMonth(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(prev.getMonth() + direction);
            return newDate;
        });
    };

    const generateCalendarDays = () => {
        const year = currentMonth.getFullYear();
        const month = currentMonth.getMonth();

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startingDay = firstDay.getDay();
        const totalDays = lastDay.getDate();

        const days = [];

        // Previous month's days
        const prevMonthLastDay = new Date(year, month, 0).getDate();
        for (let i = startingDay - 1; i >= 0; i--) {
            days.push({
                day: prevMonthLastDay - i,
                isCurrentMonth: false,
                date: new Date(year, month - 1, prevMonthLastDay - i)
            });
        }

        // Current month's days
        for (let i = 1; i <= totalDays; i++) {
            const date = new Date(year, month, i);
            days.push({
                day: i,
                isCurrentMonth: true,
                date,
                isToday: date.toDateString() === new Date().toDateString()
            });
        }

        // Next month's days
        const remainingDays = 42 - days.length;
        for (let i = 1; i <= remainingDays; i++) {
            days.push({
                day: i,
                isCurrentMonth: false,
                date: new Date(year, month + 1, i)
            });
        }

        return days;
    };

    const getAttendanceForDate = (date) => {
        if (!attendanceData?.records) return null;
        return attendanceData.records.find(record =>
            new Date(record.date).toDateString() === date.toDateString()
        );
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Present': return 'success';
            case 'Absent': return 'error';
            case 'Half-day': return 'warning';
            case 'Leave': return 'primary';
            default: return '';
        }
    };

    const getStatusEmoji = (status) => {
        switch (status) {
            case 'Present': return '✅';
            case 'Absent': return '❌';
            case 'Half-day': return '⏰';
            case 'Leave': return '🏖️';
            default: return '';
        }
    };

    // Calculate achievement badges
    const calculateAchievements = () => {
        if (!attendanceData?.stats) return [];

        const achievements = [];
        const { present = 0, totalWorkHours = 0 } = attendanceData.stats;

        if (present >= 20) {
            achievements.push({ icon: '🏆', label: 'Perfect Month', color: 'gold' });
        } else if (present >= 15) {
            achievements.push({ icon: '⭐', label: 'Star Performer', color: 'silver' });
        }

        if (totalWorkHours >= 160) {
            achievements.push({ icon: '💪', label: 'Hard Worker', color: 'bronze' });
        }

        if (attendanceData.stats.absent === 0 && present > 0) {
            achievements.push({ icon: '🎯', label: 'No Absents', color: 'emerald' });
        }

        return achievements;
    };

    const days = generateCalendarDays();
    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const achievements = calculateAchievements();

    const formatTime = (dateString) => {
        if (!dateString) return '--:--';
        return new Date(dateString).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    return (
        <Layout title="Attendance">
            {/* Achievements Banner */}
            {achievements.length > 0 && (
                <div className="achievements-banner animate-fadeInUp">
                    <div className="achievements-title">🎖️ Your Achievements</div>
                    <div className="achievements-list">
                        {achievements.map((achievement, index) => (
                            <div key={index} className={`achievement-badge ${achievement.color}`}>
                                <span className="achievement-icon">{achievement.icon}</span>
                                <span className="achievement-label">{achievement.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-4 gap-5 mb-6">
                <div className="stat-card stat-interactive animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    <div className="stat-card-icon success">
                        <span className="icon-bounce">✅</span>
                    </div>
                    <div className="stat-card-value">{attendanceData?.stats?.present || 0}</div>
                    <div className="stat-card-label">Present Days</div>
                    <div className="stat-trend positive">
                        <span>↑</span> Great work!
                    </div>
                </div>

                <div className="stat-card stat-interactive animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="stat-card-icon error">❌</div>
                    <div className="stat-card-value">{attendanceData?.stats?.absent || 0}</div>
                    <div className="stat-card-label">Absent Days</div>
                </div>

                <div className="stat-card stat-interactive animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="stat-card-icon warning">⏰</div>
                    <div className="stat-card-value">{attendanceData?.stats?.halfDay || 0}</div>
                    <div className="stat-card-label">Half Days</div>
                </div>

                <div className="stat-card stat-interactive animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="stat-card-icon primary">🕐</div>
                    <div className="stat-card-value">{attendanceData?.stats?.totalWorkHours?.toFixed(0) || 0}</div>
                    <div className="stat-card-label">Total Hours</div>
                    <div className="hours-visual">
                        <div
                            className="hours-fill"
                            style={{ width: `${Math.min((attendanceData?.stats?.totalWorkHours || 0) / 176 * 100, 100)}%` }}
                        ></div>
                    </div>
                </div>
            </div>

            {/* Calendar */}
            <div className="calendar-container animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                <div className="calendar">
                    <div className="calendar-header">
                        <button className="calendar-nav-btn" onClick={() => navigateMonth(-1)}>
                            ← Prev
                        </button>
                        <h3 className="calendar-title">
                            {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                        </h3>
                        <button className="calendar-nav-btn" onClick={() => navigateMonth(1)}>
                            Next →
                        </button>
                    </div>

                    <div className="calendar-grid">
                        {weekDays.map(day => (
                            <div key={day} className="calendar-day-header">{day}</div>
                        ))}

                        {loading ? (
                            <div className="calendar-loading">
                                <div className="spinner"></div>
                            </div>
                        ) : (
                            days.map((day, index) => {
                                const attendance = day.isCurrentMonth ? getAttendanceForDate(day.date) : null;
                                const isSelected = selectedDay?.toDateString() === day.date.toDateString();

                                return (
                                    <div
                                        key={index}
                                        className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${day.isToday ? 'today' : ''} ${attendance ? 'has-data' : ''} ${isSelected ? 'selected' : ''}`}
                                        onClick={() => attendance && setSelectedDay(day.date)}
                                    >
                                        <span className="calendar-day-number">{day.day}</span>
                                        {attendance && (
                                            <div className={`calendar-day-status ${getStatusColor(attendance.status)}`}>
                                                <span className="status-emoji">{getStatusEmoji(attendance.status)}</span>
                                            </div>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Legend */}
                    <div className="calendar-legend">
                        <div className="legend-item">
                            <span className="legend-emoji">✅</span>
                            <span>Present</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-emoji">❌</span>
                            <span>Absent</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-emoji">⏰</span>
                            <span>Half-day</span>
                        </div>
                        <div className="legend-item">
                            <span className="legend-emoji">🏖️</span>
                            <span>Leave</span>
                        </div>
                    </div>
                </div>

                {/* Day Details Panel */}
                {selectedDay && (
                    <div className="day-details animate-scaleIn">
                        <div className="details-header">
                            <h4>
                                {selectedDay.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </h4>
                            <button className="close-btn" onClick={() => setSelectedDay(null)}>✕</button>
                        </div>
                        {(() => {
                            const attendance = getAttendanceForDate(selectedDay);
                            if (!attendance) return <p className="no-data">No data available</p>;

                            return (
                                <div className="details-content">
                                    <div className="detail-status">
                                        <span className={`status-badge ${getStatusColor(attendance.status)}`}>
                                            {getStatusEmoji(attendance.status)} {attendance.status}
                                        </span>
                                    </div>
                                    <div className="detail-times">
                                        <div className="time-item">
                                            <span className="time-label">🌅 Check In</span>
                                            <span className="time-value">{formatTime(attendance.checkInTime)}</span>
                                        </div>
                                        <div className="time-item">
                                            <span className="time-label">🌙 Check Out</span>
                                            <span className="time-value">{formatTime(attendance.checkOutTime)}</span>
                                        </div>
                                    </div>
                                    <div className="detail-hours">
                                        <span className="hours-label">Total Hours</span>
                                        <span className="hours-value">{attendance.workHours?.toFixed(2) || 0} hrs</span>
                                    </div>
                                </div>
                            );
                        })()}
                    </div>
                )}
            </div>

            <style jsx>{`
        .achievements-banner {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
          border-radius: var(--radius-lg);
          padding: 20px 24px;
          margin-bottom: 24px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-left: 4px solid #f59e0b;
        }
        
        .achievements-title {
          font-weight: 600;
          color: #92400e;
          font-size: 1.125rem;
        }
        
        .achievements-list {
          display: flex;
          gap: 12px;
        }
        
        .achievement-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          border-radius: var(--radius-full);
          font-weight: 600;
          font-size: 0.875rem;
          animation: glow 2s ease-in-out infinite;
        }
        
        .achievement-badge.gold {
          background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
          color: #78350f;
        }
        
        .achievement-badge.silver {
          background: linear-gradient(135deg, #e5e7eb 0%, #9ca3af 100%);
          color: #374151;
        }
        
        .achievement-badge.bronze {
          background: linear-gradient(135deg, #fcd6b1 0%, #f59e0b 100%);
          color: #78350f;
        }
        
        .achievement-badge.emerald {
          background: linear-gradient(135deg, #6ee7b7 0%, #10b981 100%);
          color: #064e3b;
        }
        
        @keyframes glow {
          0%, 100% { box-shadow: 0 0 10px rgba(251, 191, 36, 0.3); }
          50% { box-shadow: 0 0 20px rgba(251, 191, 36, 0.6); }
        }
        
        .stat-interactive {
          cursor: pointer;
          transition: all 0.3s ease;
        }
        
        .stat-interactive:hover {
          transform: translateY(-8px) scale(1.02);
        }
        
        .icon-bounce {
          display: inline-block;
          animation: iconBounce 1s ease infinite;
        }
        
        @keyframes iconBounce {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }
        
        .stat-trend {
          margin-top: 8px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        
        .stat-trend.positive {
          color: var(--success);
        }
        
        .hours-visual {
          width: 100%;
          height: 4px;
          background: var(--gray-200);
          border-radius: 2px;
          margin-top: 12px;
          overflow: hidden;
        }
        
        .hours-fill {
          height: 100%;
          background: var(--ocean-gradient);
          border-radius: 2px;
          transition: width 0.5s ease;
        }
        
        .calendar-container {
          display: flex;
          gap: 24px;
        }
        
        .calendar {
          flex: 1;
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-card);
          overflow: hidden;
        }
        
        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 24px;
          background: var(--premium-gradient);
          color: white;
        }
        
        .calendar-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
        }
        
        .calendar-nav-btn {
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.2);
          border: none;
          border-radius: var(--radius-md);
          color: white;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s ease;
          font-family: inherit;
        }
        
        .calendar-nav-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: scale(1.05);
        }
        
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 2px;
          padding: 16px;
        }
        
        .calendar-day-header {
          text-align: center;
          padding: 12px;
          font-weight: 600;
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
        }
        
        .calendar-day {
          aspect-ratio: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 8px;
          border-radius: var(--radius-md);
          cursor: default;
          transition: all 0.2s ease;
          position: relative;
        }
        
        .calendar-day.has-data {
          cursor: pointer;
        }
        
        .calendar-day.has-data:hover {
          background: var(--gray-100);
          transform: scale(1.1);
        }
        
        .calendar-day.other-month {
          opacity: 0.3;
        }
        
        .calendar-day.today {
          background: var(--primary-50);
          border: 2px solid var(--primary-500);
        }
        
        .calendar-day.selected {
          background: var(--primary-100);
          box-shadow: 0 0 0 2px var(--primary-500);
        }
        
        .calendar-day-number {
          font-weight: 500;
          font-size: 0.9375rem;
          color: var(--text-primary);
        }
        
        .calendar-day-status {
          margin-top: 4px;
        }
        
        .status-emoji {
          font-size: 1rem;
        }
        
        .calendar-loading {
          grid-column: 1 / -1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px;
        }
        
        .calendar-legend {
          display: flex;
          gap: 24px;
          padding: 16px 24px;
          background: var(--gray-50);
          border-top: 1px solid var(--gray-200);
          justify-content: center;
        }
        
        .legend-item {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .legend-emoji {
          font-size: 1rem;
        }
        
        .day-details {
          width: 320px;
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
          overflow: hidden;
          position: sticky;
          top: 100px;
          height: fit-content;
        }
        
        .details-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px;
          background: var(--premium-gradient);
          color: white;
        }
        
        .details-header h4 {
          font-size: 1rem;
          font-weight: 600;
          color: white;
        }
        
        .close-btn {
          width: 32px;
          height: 32px;
          border: none;
          background: rgba(255, 255, 255, 0.2);
          color: white;
          border-radius: 50%;
          cursor: pointer;
          font-size: 1rem;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .details-content {
          padding: 20px;
        }
        
        .detail-status {
          text-align: center;
          margin-bottom: 20px;
        }
        
        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          border-radius: var(--radius-full);
          font-weight: 600;
          font-size: 1rem;
        }
        
        .status-badge.success {
          background: var(--success-light);
          color: var(--success-dark);
        }
        
        .status-badge.error {
          background: var(--error-light);
          color: var(--error-dark);
        }
        
        .status-badge.warning {
          background: var(--warning-light);
          color: var(--warning-dark);
        }
        
        .status-badge.primary {
          background: var(--primary-50);
          color: var(--primary-700);
        }
        
        .detail-times {
          display: flex;
          gap: 16px;
          margin-bottom: 20px;
        }
        
        .time-item {
          flex: 1;
          background: var(--gray-50);
          padding: 16px;
          border-radius: var(--radius-md);
          text-align: center;
        }
        
        .time-label {
          display: block;
          font-size: 0.75rem;
          color: var(--text-secondary);
          margin-bottom: 4px;
        }
        
        .time-value {
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        
        .detail-hours {
          background: var(--premium-gradient);
          padding: 16px;
          border-radius: var(--radius-lg);
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
        }
        
        .hours-label {
          font-weight: 500;
        }
        
        .hours-value {
          font-size: 1.25rem;
          font-weight: 700;
        }
        
        .no-data {
          padding: 40px 20px;
          text-align: center;
          color: var(--text-muted);
        }
        
        @media (max-width: 1024px) {
          .calendar-container {
            flex-direction: column;
          }
          
          .day-details {
            width: 100%;
            position: static;
          }
        }
        
        @media (max-width: 768px) {
          .achievements-banner {
            flex-direction: column;
            gap: 12px;
            text-align: center;
          }
          
          .achievements-list {
            flex-wrap: wrap;
            justify-content: center;
          }
          
          .calendar-day {
            padding: 4px;
          }
          
          .calendar-day-number {
            font-size: 0.75rem;
          }
          
          .status-emoji {
            font-size: 0.75rem;
          }
          
          .calendar-legend {
            flex-wrap: wrap;
            gap: 12px;
          }
        }
      `}</style>
        </Layout>
    );
}
