import { useState, useEffect } from 'react';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

export default function Leaves() {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [leavesData, setLeavesData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [formData, setFormData] = useState({
    leaveType: 'Paid',
    startDate: '',
    endDate: '',
    reason: ''
  });

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    try {
      const response = await api.get('/leave/my-leaves');
      if (response.data.success) {
        setLeavesData(response.data.data);
      }
    } catch (err) {
      console.error('Leaves fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.startDate || !formData.endDate || !formData.reason) {
      error('Please fill all required fields');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/leave/apply', formData);
      if (response.data.success) {
        success('🎉 Leave application submitted successfully!');
        setShowModal(false);
        setFormData({ leaveType: 'Paid', startDate: '', endDate: '', reason: '' });
        fetchLeaves();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to submit leave application');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async (leaveId) => {
    if (!confirm('Are you sure you want to cancel this leave request?')) return;

    try {
      const response = await api.delete(`/leave/${leaveId}`);
      if (response.data.success) {
        success('Leave request cancelled');
        fetchLeaves();
      }
    } catch (err) {
      error(err.response?.data?.message || 'Failed to cancel leave');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'Pending': { class: 'badge-warning', icon: '⏳' },
      'Approved': { class: 'badge-success', icon: '✅' },
      'Rejected': { class: 'badge-error', icon: '❌' }
    };
    return badges[status] || { class: 'badge-neutral', icon: '' };
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const calculateDays = () => {
    if (!formData.startDate || !formData.endDate) return 0;
    const start = new Date(formData.startDate);
    const end = new Date(formData.endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  const filteredLeaves = leavesData?.leaves?.filter(leave => {
    if (activeTab === 'all') return true;
    return leave.status.toLowerCase() === activeTab;
  }) || [];

  if (loading) {
    return (
      <Layout title="Leave Requests">
        <div className="flex items-center justify-center" style={{ height: '60vh' }}>
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="Leave Requests">
      {/* Hero Section */}
      <div className="leave-hero animate-fadeInUp">
        <div className="hero-content">
          <h2>🏖️ Take a Well-Deserved Break</h2>
          <p>Manage your leaves effortlessly</p>
        </div>
        <button className="btn btn-hero" onClick={() => setShowModal(true)}>
          <span className="btn-icon">✨</span>
          Apply for Leave
        </button>
      </div>

      {/* Leave Balance Cards */}
      <div className="balance-grid animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
        <div className="balance-card paid">
          <div className="balance-visual">
            <svg viewBox="0 0 100 100" className="balance-ring">
              <circle cx="50" cy="50" r="45" className="ring-bg" />
              <circle
                cx="50" cy="50" r="45"
                className="ring-fill"
                style={{
                  strokeDasharray: '283',
                  strokeDashoffset: 283 - (283 * (leavesData?.balance?.paid || 0) / 12)
                }}
              />
            </svg>
            <div className="balance-number">{leavesData?.balance?.paid || 0}</div>
          </div>
          <div className="balance-info">
            <span className="balance-label">Paid Leave</span>
            <span className="balance-max">of 12 days</span>
          </div>
          <div className="balance-emoji">🏝️</div>
        </div>

        <div className="balance-card sick">
          <div className="balance-visual">
            <svg viewBox="0 0 100 100" className="balance-ring">
              <circle cx="50" cy="50" r="45" className="ring-bg" />
              <circle
                cx="50" cy="50" r="45"
                className="ring-fill"
                style={{
                  strokeDasharray: '283',
                  strokeDashoffset: 283 - (283 * (leavesData?.balance?.sick || 0) / 6)
                }}
              />
            </svg>
            <div className="balance-number">{leavesData?.balance?.sick || 0}</div>
          </div>
          <div className="balance-info">
            <span className="balance-label">Sick Leave</span>
            <span className="balance-max">of 6 days</span>
          </div>
          <div className="balance-emoji">🏥</div>
        </div>

        <div className="balance-card stats">
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-value">{leavesData?.leaves?.filter(l => l.status === 'Pending').length || 0}</span>
              <span className="stat-label">Pending</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{leavesData?.leaves?.filter(l => l.status === 'Approved').length || 0}</span>
              <span className="stat-label">Approved</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{leavesData?.leaves?.length || 0}</span>
              <span className="stat-label">Total</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Leave List */}
      <div className="card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
        <div className="card-header">
          <div className="tab-group">
            {['all', 'pending', 'approved', 'rejected'].map((tab) => (
              <button
                key={tab}
                className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'pending' && leavesData?.leaves?.filter(l => l.status === 'Pending').length > 0 && (
                  <span className="tab-badge">{leavesData.leaves.filter(l => l.status === 'Pending').length}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {filteredLeaves.length > 0 ? (
          <div className="leaves-list">
            {filteredLeaves.map((leave, index) => {
              const statusInfo = getStatusBadge(leave.status);
              return (
                <div key={leave._id} className="leave-item" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="leave-type-indicator" data-type={leave.leaveType}></div>

                  <div className="leave-main">
                    <div className="leave-header">
                      <span className="leave-type">{leave.leaveType} Leave</span>
                      <span className={`badge ${statusInfo.class}`}>
                        {statusInfo.icon} {leave.status}
                      </span>
                    </div>
                    <div className="leave-dates">
                      <span className="date-icon">📅</span>
                      {formatDate(leave.startDate)} — {formatDate(leave.endDate)}
                      <span className="days-badge">{leave.totalDays} day{leave.totalDays > 1 ? 's' : ''}</span>
                    </div>
                    <p className="leave-reason">{leave.reason}</p>
                    {leave.adminComments && (
                      <div className="admin-comment">
                        <span className="comment-icon">💬</span>
                        <span>{leave.adminComments}</span>
                      </div>
                    )}
                  </div>

                  <div className="leave-actions">
                    {leave.status === 'Pending' && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleCancel(leave._id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-emoji">📋</span>
            <h3>No leave requests</h3>
            <p>You haven't applied for any {activeTab !== 'all' ? activeTab : ''} leaves yet</p>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              Apply for Leave
            </button>
          </div>
        )}
      </div>

      {/* Apply Leave Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal leave-modal animate-scaleIn" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">✨ Apply for Leave</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {/* Leave Type Selection */}
                <div className="leave-type-select">
                  {[
                    { value: 'Paid', emoji: '🏝️', label: 'Paid Leave', available: leavesData?.balance?.paid || 0 },
                    { value: 'Sick', emoji: '🏥', label: 'Sick Leave', available: leavesData?.balance?.sick || 0 },
                    { value: 'Unpaid', emoji: '📋', label: 'Unpaid Leave', available: '∞' },
                  ].map((type) => (
                    <div
                      key={type.value}
                      className={`type-option ${formData.leaveType === type.value ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, leaveType: type.value })}
                    >
                      <span className="type-emoji">{type.emoji}</span>
                      <span className="type-label">{type.label}</span>
                      <span className="type-available">{type.available} available</span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-2 gap-4">
                  <div className="form-group">
                    <label className="form-label">Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">End Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={formData.endDate}
                      min={formData.startDate || new Date().toISOString().split('T')[0]}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>

                {calculateDays() > 0 && (
                  <div className="days-preview">
                    <span className="preview-icon">📅</span>
                    <span>You're applying for <strong>{calculateDays()} day{calculateDays() > 1 ? 's' : ''}</strong> of leave</span>
                  </div>
                )}

                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <textarea
                    className="form-input"
                    placeholder="Please provide a reason for your leave request..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                    rows={4}
                  ></textarea>
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : '🚀 Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        .leave-hero {
          background: var(--premium-gradient);
          border-radius: var(--radius-xl);
          padding: 40px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
          position: relative;
          overflow: hidden;
        }
        
        .leave-hero::before {
          content: '🏖️🌴✈️';
          position: absolute;
          right: 120px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 4rem;
          opacity: 0.2;
        }
        
        .hero-content h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: white;
          margin-bottom: 8px;
        }
        
        .hero-content p {
          color: rgba(255, 255, 255, 0.8);
        }
        
        .btn-hero {
          background: white;
          color: var(--primary-600);
          padding: 14px 28px;
          font-weight: 600;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
          z-index: 1;
        }
        
        .btn-hero:hover {
          transform: translateY(-3px) scale(1.05);
        }
        
        .btn-icon {
          margin-right: 8px;
        }
        
        .balance-grid {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }
        
        .balance-card {
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-card);
          display: flex;
          align-items: center;
          gap: 20px;
          position: relative;
          overflow: hidden;
        }
        
        .balance-card.paid {
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
        }
        
        .balance-card.sick {
          background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
        }
        
        .balance-card.stats {
          background: var(--bg-card);
        }
        
        .balance-visual {
          position: relative;
          width: 80px;
          height: 80px;
        }
        
        .balance-ring {
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
        }
        
        .ring-bg {
          fill: none;
          stroke: rgba(0, 0, 0, 0.1);
          stroke-width: 8;
        }
        
        .ring-fill {
          fill: none;
          stroke-width: 8;
          stroke-linecap: round;
          transition: stroke-dashoffset 0.5s ease;
        }
        
        .balance-card.paid .ring-fill {
          stroke: var(--success);
        }
        
        .balance-card.sick .ring-fill {
          stroke: var(--warning);
        }
        
        .balance-number {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 1.75rem;
          font-weight: 800;
          color: #111827;
        }
        
        .balance-info {
          display: flex;
          flex-direction: column;
        }
        
        .balance-label {
          font-weight: 600;
          font-size: 1.125rem;
          color: #111827;
        }
        
        .balance-max {
          font-size: 0.8125rem;
          color: #4b5563;
        }
        
        .balance-emoji {
          position: absolute;
          right: 20px;
          font-size: 2.5rem;
          opacity: 0.5;
        }
        
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          width: 100%;
          text-align: center;
        }
        
        .stat-item {
          display: flex;
          flex-direction: column;
        }
        
        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-500);
        }
        
        .stat-label {
          font-size: 0.75rem;
          color: var(--text-secondary);
          text-transform: uppercase;
        }
        
        .tab-group {
          display: flex;
          gap: 8px;
        }
        
        .tab-btn {
          padding: 8px 16px;
          border: none;
          background: var(--gray-100);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 500;
          font-family: inherit;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        
        .tab-btn:hover {
          background: var(--gray-200);
        }
        
        .tab-btn.active {
          background: var(--primary-500);
          color: white;
        }
        
        .tab-badge {
          background: white;
          color: var(--primary-600);
          font-size: 0.75rem;
          padding: 2px 6px;
          border-radius: var(--radius-full);
          font-weight: 600;
        }
        
        .leaves-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .leave-item {
          display: flex;
          gap: 16px;
          padding: 20px;
          background: var(--gray-50);
          border-radius: var(--radius-lg);
          transition: all 0.2s ease;
          animation: fadeSlideIn 0.3s ease forwards;
          opacity: 0;
        }
        
        @keyframes fadeSlideIn {
          from {
            opacity: 0;
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        
        .leave-item:hover {
          background: white;
          box-shadow: var(--shadow-md);
        }
        
        .leave-type-indicator {
          width: 4px;
          border-radius: 2px;
          align-self: stretch;
        }
        
        .leave-type-indicator[data-type="Paid"] {
          background: var(--success);
        }
        
        .leave-type-indicator[data-type="Sick"] {
          background: var(--warning);
        }
        
        .leave-type-indicator[data-type="Unpaid"] {
          background: var(--gray-400);
        }
        
        .leave-main {
          flex: 1;
        }
        
        .leave-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        
        .leave-type {
          font-weight: 600;
          color: var(--text-primary);
        }
        
        .leave-dates {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.9375rem;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }
        
        .date-icon {
          font-size: 1rem;
        }
        
        .days-badge {
          background: var(--primary-50);
          color: var(--primary-600);
          padding: 2px 8px;
          border-radius: var(--radius-full);
          font-size: 0.75rem;
          font-weight: 600;
        }
        
        .leave-reason {
          font-size: 0.875rem;
          color: var(--text-primary);
          margin-bottom: 8px;
        }
        
        .admin-comment {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: white;
          border-radius: var(--radius-md);
          border-left: 3px solid var(--primary-400);
          font-size: 0.8125rem;
          color: var(--text-secondary);
          font-style: italic;
        }
        
        .leave-actions {
          display: flex;
          align-items: center;
        }
        
        .empty-state {
          text-align: center;
          padding: 60px 24px;
        }
        
        .empty-emoji {
          font-size: 4rem;
          display: block;
          margin-bottom: 16px;
        }
        
        .empty-state h3 {
          font-size: 1.25rem;
          margin-bottom: 8px;
        }
        
        .empty-state p {
          color: var(--text-secondary);
          margin-bottom: 24px;
        }
        
        .leave-modal {
          max-width: 560px;
        }
        
        .leave-type-select {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }
        
        .type-option {
          padding: 16px;
          border: 2px solid var(--gray-200);
          border-radius: var(--radius-lg);
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .type-option:hover {
          border-color: var(--primary-300);
        }
        
        .type-option.selected {
          border-color: var(--primary-500);
          background: var(--primary-50);
        }
        
        .type-emoji {
          font-size: 2rem;
          display: block;
          margin-bottom: 8px;
        }
        
        .type-label {
          display: block;
          font-weight: 600;
          margin-bottom: 4px;
        }
        
        .type-available {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        
        .days-preview {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px 16px;
          background: var(--primary-50);
          border-radius: var(--radius-md);
          margin-bottom: 20px;
          font-size: 0.9375rem;
        }
        
        .preview-icon {
          font-size: 1.25rem;
        }
        
        @media (max-width: 768px) {
          .leave-hero {
            flex-direction: column;
            text-align: center;
            gap: 20px;
            padding: 24px;
          }
          
          .leave-hero::before {
            display: none;
          }
          
          .balance-grid {
            grid-template-columns: 1fr;
          }
          
          .tab-group {
            flex-wrap: wrap;
          }
          
          .leave-item {
            flex-direction: column;
          }
          
          .leave-type-indicator {
            width: 100%;
            height: 4px;
          }
          
          .leave-type-select {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </Layout>
  );
}
