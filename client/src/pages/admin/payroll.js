import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import api from '@/utils/api';

export default function AdminPayroll() {
    const { isAdmin } = useAuth();
    const { success, error } = useToast();
    const router = useRouter();
    const { id } = router.query;

    const [employees, setEmployees] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        baseSalary: 0,
        hra: 0,
        allowances: 0,
        deductions: 0
    });

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchEmployees();
    }, [isAdmin, router]);

    useEffect(() => {
        if (id && employees.length > 0) {
            const emp = employees.find(e => e._id === id);
            if (emp) {
                selectEmployee(emp);
            }
        }
    }, [id, employees]);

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

    const selectEmployee = (employee) => {
        setSelectedEmployee(employee);
        setFormData({
            baseSalary: employee.profile?.salaryStructure?.baseSalary || 0,
            hra: employee.profile?.salaryStructure?.hra || 0,
            allowances: employee.profile?.salaryStructure?.allowances || 0,
            deductions: employee.profile?.salaryStructure?.deductions || 0
        });
    };

    const handleSave = async () => {
        if (!selectedEmployee) return;

        setSaving(true);
        try {
            const response = await api.put(`/admin/payroll/${selectedEmployee._id}`, formData);
            if (response.data.success) {
                success('Payroll updated successfully!');
                fetchEmployees();
            }
        } catch (err) {
            error(err.response?.data?.message || 'Failed to update payroll');
        } finally {
            setSaving(false);
        }
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount || 0);
    };

    const calculateNet = () => {
        return (
            (parseFloat(formData.baseSalary) || 0) +
            (parseFloat(formData.hra) || 0) +
            (parseFloat(formData.allowances) || 0) -
            (parseFloat(formData.deductions) || 0)
        );
    };

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    if (loading) {
        return (
            <Layout title="Payroll Management">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Payroll Management">
            <div className="payroll-container">
                {/* Employee List */}
                <div className="employee-list animate-fadeInUp">
                    <div className="list-header">
                        <h3>Employees</h3>
                    </div>
                    <div className="list-content">
                        {employees.map((employee) => (
                            <div
                                key={employee._id}
                                className={`employee-item ${selectedEmployee?._id === employee._id ? 'active' : ''}`}
                                onClick={() => selectEmployee(employee)}
                            >
                                <div className="employee-avatar small">
                                    {getInitials(employee.profile?.fullName)}
                                </div>
                                <div className="employee-info">
                                    <span className="employee-name">{employee.profile?.fullName}</span>
                                    <span className="employee-id">{employee.employeeId}</span>
                                </div>
                                <div className="employee-salary">
                                    {formatCurrency(
                                        (employee.profile?.salaryStructure?.baseSalary || 0) +
                                        (employee.profile?.salaryStructure?.hra || 0) +
                                        (employee.profile?.salaryStructure?.allowances || 0) -
                                        (employee.profile?.salaryStructure?.deductions || 0)
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Payroll Editor */}
                <div className="payroll-editor animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                    {selectedEmployee ? (
                        <>
                            <div className="editor-header">
                                <div className="selected-employee">
                                    <div className="employee-avatar">
                                        {getInitials(selectedEmployee.profile?.fullName)}
                                    </div>
                                    <div>
                                        <h3>{selectedEmployee.profile?.fullName}</h3>
                                        <p>{selectedEmployee.profile?.jobDetails?.position} • {selectedEmployee.profile?.jobDetails?.department}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="salary-form">
                                <h4>Salary Structure</h4>

                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Base Salary</label>
                                        <div className="input-with-prefix">
                                            <span className="prefix">₹</span>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.baseSalary}
                                                onChange={(e) => setFormData({ ...formData, baseSalary: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">HRA (House Rent Allowance)</label>
                                        <div className="input-with-prefix">
                                            <span className="prefix">₹</span>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.hra}
                                                onChange={(e) => setFormData({ ...formData, hra: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Other Allowances</label>
                                        <div className="input-with-prefix">
                                            <span className="prefix">₹</span>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.allowances}
                                                onChange={(e) => setFormData({ ...formData, allowances: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label className="form-label">Deductions</label>
                                        <div className="input-with-prefix deduction">
                                            <span className="prefix">₹</span>
                                            <input
                                                type="number"
                                                className="form-input"
                                                value={formData.deductions}
                                                onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="salary-summary">
                                    <div className="summary-row">
                                        <span>Gross Salary</span>
                                        <span>{formatCurrency(
                                            (parseFloat(formData.baseSalary) || 0) +
                                            (parseFloat(formData.hra) || 0) +
                                            (parseFloat(formData.allowances) || 0)
                                        )}</span>
                                    </div>
                                    <div className="summary-row deduction">
                                        <span>Total Deductions</span>
                                        <span>- {formatCurrency(formData.deductions)}</span>
                                    </div>
                                    <div className="summary-row net">
                                        <span>Net Salary</span>
                                        <span>{formatCurrency(calculateNet())}</span>
                                    </div>
                                </div>

                                <button
                                    className="btn btn-primary btn-lg w-full"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? 'Saving...' : 'Save Payroll'}
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="empty-editor">
                            <p>Select an employee to edit their payroll</p>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
        .payroll-container {
          display: grid;
          grid-template-columns: 350px 1fr;
          gap: 24px;
          height: calc(100vh - 200px);
        }

        .employee-list {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-card);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .list-header {
          padding: 20px;
          border-bottom: 1px solid var(--gray-200);
        }

        .list-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
        }

        .list-content {
          flex: 1;
          overflow-y: auto;
          padding: 8px;
        }

        .employee-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border-radius: var(--radius-md);
          cursor: pointer;
          transition: all var(--transition-base);
        }

        .employee-item:hover {
          background: var(--gray-50);
        }

        .employee-item.active {
          background: var(--primary-50);
        }

        .employee-avatar {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--ocean-gradient);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1rem;
          font-weight: 600;
          color: white;
        }

        .employee-avatar.small {
          width: 40px;
          height: 40px;
          font-size: 0.875rem;
        }

        .employee-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .employee-name {
          font-weight: 500;
          font-size: 0.9375rem;
        }

        .employee-id {
          font-size: 0.75rem;
          color: var(--text-muted);
        }

        .employee-salary {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--success);
        }

        .payroll-editor {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          box-shadow: var(--shadow-card);
          padding: 24px;
          overflow-y: auto;
        }

        .editor-header {
          margin-bottom: 24px;
          padding-bottom: 24px;
          border-bottom: 1px solid var(--gray-200);
        }

        .selected-employee {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .selected-employee h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .selected-employee p {
          font-size: 0.875rem;
          color: var(--text-secondary);
        }

        .salary-form h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 20px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }

        .input-with-prefix {
          position: relative;
        }

        .input-with-prefix .prefix {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: var(--text-secondary);
          font-weight: 500;
        }

        .input-with-prefix .form-input {
          padding-left: 36px;
        }

        .input-with-prefix.deduction .form-input {
          border-color: var(--error-light);
        }

        .salary-summary {
          background: var(--gray-50);
          border-radius: var(--radius-lg);
          padding: 20px;
          margin-bottom: 24px;
        }

        .summary-row {
          display: flex;
          justify-content: space-between;
          padding: 12px 0;
          border-bottom: 1px solid var(--gray-200);
          font-size: 0.9375rem;
        }

        .summary-row:last-child {
          border-bottom: none;
        }

        .summary-row.deduction span:last-child {
          color: var(--error);
        }

        .summary-row.net {
          font-size: 1.125rem;
          font-weight: 700;
          color: var(--success);
          padding-top: 16px;
          margin-top: 8px;
          border-top: 2px solid var(--gray-300);
        }

        .empty-editor {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
        }

        @media (max-width: 1024px) {
          .payroll-container {
            grid-template-columns: 1fr;
            height: auto;
          }

          .employee-list {
            max-height: 300px;
          }
        }
      `}</style>
        </Layout>
    );
}
