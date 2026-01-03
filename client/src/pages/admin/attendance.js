import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';

export default function AdminAttendance() {
    const { isAdmin } = useAuth();
    const router = useRouter();
    const [attendance, setAttendance] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchAttendance();
    }, [isAdmin, router, selectedDate]);

    const fetchAttendance = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/attendance/all?date=${selectedDate}`);
            if (response.data.success) {
                setAttendance(response.data.data);
            }
        } catch (err) {
            console.error('Attendance fetch error:', err);
        } finally {
            setLoading(false);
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

    const getStatusBadge = (status) => {
        const badges = {
            'Present': 'badge-success',
            'Absent': 'badge-error',
            'Half-day': 'badge-warning',
            'Leave': 'badge-primary'
        };
        return badges[status] || 'badge-neutral';
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    const stats = {
        present: attendance.filter(a => a.status === 'Present').length,
        absent: attendance.filter(a => a.status === 'Absent').length,
        halfDay: attendance.filter(a => a.status === 'Half-day').length,
        leave: attendance.filter(a => a.status === 'Leave').length
    };

    return (
        <Layout title="Attendance Overview">
            {/* Date Selector */}
            <div className="attendance-header animate-fadeInUp">
                <div className="date-selector">
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                            const d = new Date(selectedDate);
                            d.setDate(d.getDate() - 1);
                            setSelectedDate(d.toISOString().split('T')[0]);
                        }}
                    >
                        ← Previous
                    </button>
                    <input
                        type="date"
                        className="form-input date-input"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                    />
                    <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => {
                            const d = new Date(selectedDate);
                            d.setDate(d.getDate() + 1);
                            setSelectedDate(d.toISOString().split('T')[0]);
                        }}
                        disabled={selectedDate >= new Date().toISOString().split('T')[0]}
                    >
                        Next →
                    </button>
                </div>
                <div className="date-display">
                    {new Date(selectedDate).toLocaleDateString('en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                    })}
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-4 gap-5 mb-6">
                <div className="stat-card animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    <div className="stat-card-icon success">✅</div>
                    <div className="stat-card-value">{stats.present}</div>
                    <div className="stat-card-label">Present</div>
                </div>

                <div className="stat-card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="stat-card-icon error">❌</div>
                    <div className="stat-card-value">{stats.absent}</div>
                    <div className="stat-card-label">Absent</div>
                </div>

                <div className="stat-card animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="stat-card-icon warning">⏰</div>
                    <div className="stat-card-value">{stats.halfDay}</div>
                    <div className="stat-card-label">Half Day</div>
                </div>

                <div className="stat-card animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="stat-card-icon primary">🏖️</div>
                    <div className="stat-card-value">{stats.leave}</div>
                    <div className="stat-card-label">On Leave</div>
                </div>
            </div>

            {/* Attendance Table */}
            <div className="card animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                <div className="card-header">
                    <h3 className="card-title">Attendance Records</h3>
                    <span className="badge badge-neutral">{attendance.length} records</span>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center p-6">
                        <div className="spinner"></div>
                    </div>
                ) : attendance.length > 0 ? (
                    <div className="table-container">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Employee</th>
                                    <th>Department</th>
                                    <th>Check In</th>
                                    <th>Check Out</th>
                                    <th>Work Hours</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendance.map((record) => (
                                    <tr key={record._id}>
                                        <td>
                                            <div className="employee-cell">
                                                <div className="employee-avatar">
                                                    {getInitials(record.userId?.profile?.fullName)}
                                                </div>
                                                <div>
                                                    <div className="employee-name">{record.userId?.profile?.fullName || 'Unknown'}</div>
                                                    <div className="employee-id">{record.userId?.employeeId}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{record.userId?.profile?.jobDetails?.department || 'N/A'}</td>
                                        <td>{formatTime(record.checkInTime)}</td>
                                        <td>{formatTime(record.checkOutTime)}</td>
                                        <td>{record.workHours ? `${record.workHours.toFixed(2)} hrs` : '--'}</td>
                                        <td>
                                            <span className={`badge ${getStatusBadge(record.status)}`}>
                                                {record.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center p-6">
                        <p className="text-muted">No attendance records for this date</p>
                    </div>
                )}
            </div>

            <style jsx>{`
        .attendance-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding: 20px;
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-card);
        }

        .date-selector {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .date-input {
          width: auto;
          padding: 10px 16px;
        }

        .date-display {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
        }

        .employee-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .employee-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.875rem;
          font-weight: 600;
          color: white;
        }

        .employee-name {
          font-weight: 500;
        }

        .employee-id {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        @media (max-width: 768px) {
          .attendance-header {
            flex-direction: column;
            gap: 16px;
          }
        }
      `}</style>
        </Layout>
    );
}
