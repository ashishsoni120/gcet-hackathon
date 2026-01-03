import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

export default function AdminLeaves() {
    const { isAdmin } = useAuth();
    const { success, error } = useToast();
    const router = useRouter();
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('Pending');
    const [selectedLeave, setSelectedLeave] = useState(null);
    const [comment, setComment] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchLeaves();
    }, [isAdmin, router, filter]);

    const fetchLeaves = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/admin/leaves${filter ? `?status=${filter}` : ''}`);
            if (response.data.success) {
                setLeaves(response.data.data);
            }
        } catch (err) {
            console.error('Leaves fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (leaveId, status) => {
        setProcessing(true);
        try {
            const response = await api.put(`/admin/leave/${leaveId}`, {
                status,
                adminComments: comment
            });
            if (response.data.success) {
                success(`Leave request ${status.toLowerCase()} successfully`);
                setSelectedLeave(null);
                setComment('');
                fetchLeaves();
            }
        } catch (err) {
            error(err.response?.data?.message || 'Action failed');
        } finally {
            setProcessing(false);
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const getStatusBadge = (status) => {
        const badges = {
            'Pending': 'badge-warning',
            'Approved': 'badge-success',
            'Rejected': 'badge-error'
        };
        return badges[status] || 'badge-neutral';
    };

    if (loading) {
        return (
            <Layout title="Leave Approvals">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Leave Approvals">
            {/* Filter Tabs */}
            <div className="filter-tabs animate-fadeInUp">
                {['Pending', 'Approved', 'Rejected', ''].map((status) => (
                    <button
                        key={status || 'all'}
                        className={`filter-tab ${filter === status ? 'active' : ''}`}
                        onClick={() => setFilter(status)}
                    >
                        {status || 'All'}
                        {status === 'Pending' && leaves.filter(l => l.status === 'Pending').length > 0 && (
                            <span className="tab-count">{leaves.filter(l => l.status === 'Pending').length}</span>
                        )}
                    </button>
                ))}
            </div>

            {/* Leaves List */}
            <div className="leaves-list animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                {leaves.length > 0 ? (
                    leaves.map((leave) => (
                        <div key={leave._id} className="leave-card">
                            <div className="leave-employee">
                                <div className="employee-avatar">
                                    {leave.userId?.profile?.fullName?.charAt(0) || 'U'}
                                </div>
                                <div className="employee-info">
                                    <h4>{leave.userId?.profile?.fullName || 'Unknown'}</h4>
                                    <p>{leave.userId?.employeeId} • {leave.userId?.profile?.jobDetails?.department}</p>
                                </div>
                            </div>

                            <div className="leave-details">
                                <div className="detail-row">
                                    <span className="detail-label">Type</span>
                                    <span className="badge badge-primary">{leave.leaveType}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Duration</span>
                                    <span>{formatDate(leave.startDate)} - {formatDate(leave.endDate)}</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Days</span>
                                    <span>{leave.totalDays} day(s)</span>
                                </div>
                                <div className="detail-row">
                                    <span className="detail-label">Reason</span>
                                    <span className="reason-text">{leave.reason}</span>
                                </div>
                            </div>

                            <div className="leave-status">
                                <span className={`badge ${getStatusBadge(leave.status)}`}>
                                    {leave.status}
                                </span>
                                {leave.adminComments && (
                                    <p className="admin-comment">"{leave.adminComments}"</p>
                                )}
                            </div>

                            {leave.status === 'Pending' && (
                                <div className="leave-actions">
                                    <button
                                        className="btn btn-success btn-sm"
                                        onClick={() => setSelectedLeave({ ...leave, action: 'Approved' })}
                                    >
                                        ✓ Approve
                                    </button>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => setSelectedLeave({ ...leave, action: 'Rejected' })}
                                    >
                                        ✕ Reject
                                    </button>
                                </div>
                            )}
                        </div>
                    ))
                ) : (
                    <div className="empty-state">
                        <p>No {filter.toLowerCase() || ''} leave requests found</p>
                    </div>
                )}
            </div>

            {/* Action Modal */}
            {selectedLeave && (
                <div className="modal-overlay" onClick={() => setSelectedLeave(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3 className="modal-title">
                                {selectedLeave.action === 'Approved' ? 'Approve' : 'Reject'} Leave Request
                            </h3>
                            <button className="modal-close" onClick={() => setSelectedLeave(null)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="confirmation-info">
                                <p>
                                    You are about to <strong>{selectedLeave.action.toLowerCase()}</strong> the leave request from{' '}
                                    <strong>{selectedLeave.userId?.profile?.fullName}</strong> for{' '}
                                    <strong>{selectedLeave.totalDays} day(s)</strong> ({selectedLeave.leaveType}).
                                </p>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Add Comment (Optional)</label>
                                <textarea
                                    className="form-input"
                                    placeholder="Add a comment for the employee..."
                                    value={comment}
                                    onChange={(e) => setComment(e.target.value)}
                                    rows={3}
                                ></textarea>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setSelectedLeave(null)}>
                                Cancel
                            </button>
                            <button
                                className={`btn ${selectedLeave.action === 'Approved' ? 'btn-success' : 'btn-danger'}`}
                                onClick={() => handleAction(selectedLeave._id, selectedLeave.action)}
                                disabled={processing}
                            >
                                {processing ? 'Processing...' : `Confirm ${selectedLeave.action === 'Approved' ? 'Approval' : 'Rejection'}`}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
        .filter-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 24px;
        }

        .filter-tab {
          padding: 10px 20px;
          background: var(--bg-card);
          border: 2px solid var(--gray-200);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 500;
          font-size: 0.9375rem;
          transition: all var(--transition-base);
          font-family: inherit;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .filter-tab:hover {
          border-color: var(--primary-300);
        }

        .filter-tab.active {
          background: var(--primary-50);
          border-color: var(--primary-500);
          color: var(--primary-600);
        }

        .tab-count {
          background: var(--error);
          color: white;
          font-size: 0.75rem;
          padding: 2px 8px;
          border-radius: var(--radius-full);
        }

        .leaves-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .leave-card {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 24px;
          box-shadow: var(--shadow-card);
          display: grid;
          grid-template-columns: 250px 1fr 150px auto;
          gap: 24px;
          align-items: start;
        }

        .leave-employee {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .employee-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.25rem;
          font-weight: 700;
          color: white;
        }

        .employee-info h4 {
          font-weight: 600;
          margin-bottom: 4px;
        }

        .employee-info p {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .leave-details {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .detail-row {
          display: flex;
          gap: 12px;
          font-size: 0.9375rem;
        }

        .detail-label {
          color: var(--text-secondary);
          min-width: 70px;
        }

        .reason-text {
          color: var(--text-primary);
        }

        .leave-status {
          text-align: center;
        }

        .admin-comment {
          margin-top: 8px;
          font-size: 0.8125rem;
          color: var(--text-secondary);
          font-style: italic;
        }

        .leave-actions {
          display: flex;
          gap: 8px;
        }

        .empty-state {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 48px;
          text-align: center;
          color: var(--text-muted);
        }

        .confirmation-info {
          background: var(--gray-50);
          padding: 16px;
          border-radius: var(--radius-md);
          margin-bottom: 20px;
        }

        .confirmation-info p {
          color: var(--text-secondary);
        }

        @media (max-width: 1024px) {
          .leave-card {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </Layout>
    );
}
