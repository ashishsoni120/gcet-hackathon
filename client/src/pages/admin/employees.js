import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';

export default function AdminEmployees() {
    const { isAdmin } = useAuth();
    const router = useRouter();
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState(null);

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchEmployees();
    }, [isAdmin, router]);

    const fetchEmployees = async () => {
        try {
            const response = await api.get('/admin/employees');
            if (response.data.success) {
                setEmployees(response.data.data);
            }
        } catch (err) {
            console.error('Employees fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const filteredEmployees = employees.filter(emp => {
        const searchLower = search.toLowerCase();
        return (
            emp.profile?.fullName?.toLowerCase().includes(searchLower) ||
            emp.email?.toLowerCase().includes(searchLower) ||
            emp.employeeId?.toLowerCase().includes(searchLower) ||
            emp.profile?.jobDetails?.department?.toLowerCase().includes(searchLower)
        );
    });

    const getStatusBadge = (status) => {
        if (status === 'On Leave') return 'badge-primary';
        if (status === 'Present' || status === 'Not Checked In') return 'badge-success';
        return 'badge-neutral';
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    if (loading) {
        return (
            <Layout title="Employees">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Employees">
            {/* Search and Stats */}
            <div className="employees-header animate-fadeInUp">
                <div className="search-box">
                    <span className="search-icon">🔍</span>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Search employees by name, email, ID, or department..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <div className="employees-count">
                    <span className="count-value">{filteredEmployees.length}</span>
                    <span className="count-label">Employees</span>
                </div>
            </div>

            {/* Employees Grid */}
            <div className="employees-grid">
                {filteredEmployees.map((employee, index) => (
                    <div
                        key={employee._id}
                        className={`employee-card animate-fadeInUp stagger-${(index % 4) + 1}`}
                        style={{ opacity: 0 }}
                        onClick={() => setSelectedEmployee(employee)}
                    >
                        <div className="employee-avatar">
                            {employee.profile?.profilePicture ? (
                                <img src={employee.profile.profilePicture} alt={employee.profile?.fullName} />
                            ) : (
                                <span>{getInitials(employee.profile?.fullName)}</span>
                            )}
                        </div>
                        <div className="employee-info">
                            <h4>{employee.profile?.fullName || 'Unknown'}</h4>
                            <p className="employee-position">{employee.profile?.jobDetails?.position || 'Staff'}</p>
                            <p className="employee-department">{employee.profile?.jobDetails?.department || 'General'}</p>
                        </div>
                        <div className="employee-status">
                            <span className={`badge ${getStatusBadge(employee.todayStatus)}`}>
                                {employee.todayStatus}
                            </span>
                        </div>
                        <div className="employee-meta">
                            <span>{employee.employeeId}</span>
                        </div>
                    </div>
                ))}
            </div>

            {filteredEmployees.length === 0 && (
                <div className="text-center p-6">
                    <p className="text-muted">No employees found matching your search</p>
                </div>
            )}

            {/* Employee Details Modal */}
            {selectedEmployee && (
                <div className="modal-overlay" onClick={() => setSelectedEmployee(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                        <div className="modal-header">
                            <h3 className="modal-title">Employee Details</h3>
                            <button className="modal-close" onClick={() => setSelectedEmployee(null)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="employee-detail-header">
                                <div className="employee-avatar large">
                                    {selectedEmployee.profile?.profilePicture ? (
                                        <img src={selectedEmployee.profile.profilePicture} alt={selectedEmployee.profile?.fullName} />
                                    ) : (
                                        <span>{getInitials(selectedEmployee.profile?.fullName)}</span>
                                    )}
                                </div>
                                <div>
                                    <h3>{selectedEmployee.profile?.fullName}</h3>
                                    <p>{selectedEmployee.email}</p>
                                    <span className={`badge ${selectedEmployee.role === 'Admin' ? 'badge-primary' : 'badge-success'}`}>
                                        {selectedEmployee.role}
                                    </span>
                                </div>
                            </div>

                            <div className="detail-grid">
                                <div className="detail-item">
                                    <label>Employee ID</label>
                                    <p>{selectedEmployee.employeeId}</p>
                                </div>
                                <div className="detail-item">
                                    <label>Department</label>
                                    <p>{selectedEmployee.profile?.jobDetails?.department || 'N/A'}</p>
                                </div>
                                <div className="detail-item">
                                    <label>Position</label>
                                    <p>{selectedEmployee.profile?.jobDetails?.position || 'N/A'}</p>
                                </div>
                                <div className="detail-item">
                                    <label>Phone</label>
                                    <p>{selectedEmployee.profile?.phone || 'Not provided'}</p>
                                </div>
                                <div className="detail-item">
                                    <label>Joining Date</label>
                                    <p>{selectedEmployee.profile?.jobDetails?.joiningDate
                                        ? new Date(selectedEmployee.profile.jobDetails.joiningDate).toLocaleDateString()
                                        : 'N/A'
                                    }</p>
                                </div>
                                <div className="detail-item">
                                    <label>Status</label>
                                    <span className={`badge ${selectedEmployee.isActive ? 'badge-success' : 'badge-error'}`}>
                                        {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h4>Leave Balance</h4>
                                <div className="leave-balance-grid">
                                    <div className="leave-balance-item">
                                        <span className="balance-value">{selectedEmployee.leaveBalance?.paid || 0}</span>
                                        <span className="balance-label">Paid</span>
                                    </div>
                                    <div className="leave-balance-item">
                                        <span className="balance-value">{selectedEmployee.leaveBalance?.sick || 0}</span>
                                        <span className="balance-label">Sick</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setSelectedEmployee(null)}>
                                Close
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={() => router.push(`/admin/payroll?id=${selectedEmployee._id}`)}
                            >
                                Edit Payroll
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
        .employees-header {
          display: flex;
          gap: 24px;
          margin-bottom: 24px;
          align-items: center;
        }

        .search-box {
          flex: 1;
          position: relative;
        }

        .search-box .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 1.25rem;
        }

        .search-box .form-input {
          padding-left: 48px;
        }

        .employees-count {
          background: var(--bg-card);
          padding: 16px 24px;
          border-radius: var(--radius-lg);
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: var(--shadow-card);
        }

        .count-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-500);
        }

        .count-label {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }

        .employees-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: 20px;
        }

        .employee-card {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 24px;
          box-shadow: var(--shadow-card);
          cursor: pointer;
          transition: all var(--transition-base);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .employee-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl);
        }

        .employee-avatar {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 700;
          color: white;
          margin-bottom: 16px;
        }

        .employee-avatar.large {
          width: 80px;
          height: 80px;
          font-size: 2rem;
        }

        .employee-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }

        .employee-info h4 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .employee-position {
          font-size: 0.9375rem;
          color: var(--text-primary);
          margin-bottom: 2px;
        }

        .employee-department {
          font-size: 0.8125rem;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }

        .employee-status {
          margin-bottom: 8px;
        }

        .employee-meta {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .employee-detail-header {
          display: flex;
          gap: 20px;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--gray-200);
        }

        .employee-detail-header h3 {
          font-size: 1.25rem;
          margin-bottom: 4px;
          color: var(--text-primary);
        }

        .employee-detail-header p {
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .detail-item label {
          display: block;
          font-size: 0.75rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 4px;
        }

        .detail-item p {
          color: var(--text-primary);
          font-weight: 500;
        }

        .detail-section {
          background: var(--gray-100);
          padding: 16px;
          border-radius: var(--radius-md);
        }

        .detail-section h4 {
          font-size: 0.875rem;
          font-weight: 600;
          margin-bottom: 12px;
          color: var(--text-primary);
        }

        .leave-balance-grid {
          display: flex;
          gap: 24px;
        }

        .leave-balance-item {
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .balance-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--primary-500);
        }

        .balance-label {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
      `}</style>
        </Layout>
    );
}
