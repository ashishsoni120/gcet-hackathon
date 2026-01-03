import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';

export default function Register() {
    const [formData, setFormData] = useState({
        employeeId: '',
        fullName: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'Employee',
        department: 'General',
        position: 'Staff'
    });
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const { register, isAuthenticated, loading } = useAuth();
    const { success, error } = useToast();
    const router = useRouter();

    useEffect(() => {
        if (!loading && isAuthenticated) {
            router.push('/dashboard');
        }
    }, [isAuthenticated, loading, router]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.employeeId) {
            newErrors.employeeId = 'Employee ID is required';
        }

        if (!formData.fullName) {
            newErrors.fullName = 'Full name is required';
        }

        if (!formData.email) {
            newErrors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required';
        } else if (formData.password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }

        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setIsLoading(true);
        const result = await register(formData);
        setIsLoading(false);

        if (result.success) {
            success('Account created successfully!');
            router.push('/dashboard');
        } else {
            error(result.message);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ height: '100vh' }}>
                <div className="spinner"></div>
            </div>
        );
    }

    return (
        <>
            <Head>
                <title>Register - Dayflow HRMS</title>
            </Head>

            <div className="auth-container">
                <div className="auth-left">
                    <div className="auth-brand animate-fadeIn">
                        <div className="auth-logo">D</div>
                        <h1 className="auth-title">Dayflow</h1>
                        <p className="auth-tagline">Every workday, perfectly aligned.</p>
                    </div>
                    <div className="auth-illustration animate-float">
                        <div className="illustration-circle"></div>
                        <div className="illustration-circle small"></div>
                        <div className="illustration-circle tiny"></div>
                    </div>
                    <div className="auth-features">
                        <div className="auth-feature animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                            <span className="feature-icon">✨</span>
                            <span>Beautiful Dashboard</span>
                        </div>
                        <div className="auth-feature animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                            <span className="feature-icon">🔒</span>
                            <span>Secure & Reliable</span>
                        </div>
                        <div className="auth-feature animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                            <span className="feature-icon">⚡</span>
                            <span>Fast & Efficient</span>
                        </div>
                    </div>
                </div>

                <div className="auth-right">
                    <div className="auth-form-container animate-scaleIn">
                        <div className="auth-form-header">
                            <h2>Create Account</h2>
                            <p>Join Dayflow to manage your workdays</p>
                        </div>

                        <form onSubmit={handleSubmit} className="auth-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Employee ID</label>
                                    <input
                                        type="text"
                                        name="employeeId"
                                        className={`form-input ${errors.employeeId ? 'error' : ''}`}
                                        placeholder="EMP001"
                                        value={formData.employeeId}
                                        onChange={handleChange}
                                    />
                                    {errors.employeeId && <div className="form-error">{errors.employeeId}</div>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        className={`form-input ${errors.fullName ? 'error' : ''}`}
                                        placeholder="John Doe"
                                        value={formData.fullName}
                                        onChange={handleChange}
                                    />
                                    {errors.fullName && <div className="form-error">{errors.fullName}</div>}
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    className={`form-input ${errors.email ? 'error' : ''}`}
                                    placeholder="you@company.com"
                                    value={formData.email}
                                    onChange={handleChange}
                                />
                                {errors.email && <div className="form-error">{errors.email}</div>}
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Role</label>
                                    <select
                                        name="role"
                                        className="form-input form-select"
                                        value={formData.role}
                                        onChange={handleChange}
                                    >
                                        <option value="Employee">Employee</option>
                                        <option value="Admin">Admin / HR</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Department</label>
                                    <select
                                        name="department"
                                        className="form-input form-select"
                                        value={formData.department}
                                        onChange={handleChange}
                                    >
                                        <option value="General">General</option>
                                        <option value="Engineering">Engineering</option>
                                        <option value="Marketing">Marketing</option>
                                        <option value="Sales">Sales</option>
                                        <option value="HR">Human Resources</option>
                                        <option value="Finance">Finance</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label className="form-label">Password</label>
                                    <input
                                        type="password"
                                        name="password"
                                        className={`form-input ${errors.password ? 'error' : ''}`}
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={handleChange}
                                    />
                                    {errors.password && <div className="form-error">{errors.password}</div>}
                                </div>

                                <div className="form-group">
                                    <label className="form-label">Confirm Password</label>
                                    <input
                                        type="password"
                                        name="confirmPassword"
                                        className={`form-input ${errors.confirmPassword ? 'error' : ''}`}
                                        placeholder="••••••••"
                                        value={formData.confirmPassword}
                                        onChange={handleChange}
                                    />
                                    {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn btn-primary btn-lg w-full"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Creating Account...' : 'Create Account'}
                            </button>
                        </form>

                        <div className="auth-footer">
                            <p>Already have an account? <Link href="/login">Sign in</Link></p>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .auth-container {
          display: flex;
          min-height: 100vh;
        }
        
        .auth-left {
          flex: 1;
          background: var(--bg-sidebar);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px;
          position: relative;
          overflow: hidden;
        }
        
        .auth-brand {
          text-align: center;
          z-index: 1;
        }
        
        .auth-logo {
          width: 80px;
          height: 80px;
          background: var(--ocean-gradient);
          border-radius: 20px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.5rem;
          font-weight: 800;
          color: white;
          margin: 0 auto 24px;
          box-shadow: 0 10px 40px rgba(0, 102, 204, 0.4);
        }
        
        .auth-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: white;
          margin-bottom: 8px;
        }
        
        .auth-tagline {
          font-size: 1.125rem;
          color: rgba(255, 255, 255, 0.7);
        }
        
        .auth-illustration {
          position: absolute;
          width: 400px;
          height: 400px;
          opacity: 0.1;
        }
        
        .illustration-circle {
          position: absolute;
          border: 2px solid white;
          border-radius: 50%;
          width: 300px;
          height: 300px;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
        }
        
        .illustration-circle.small {
          width: 200px;
          height: 200px;
        }
        
        .illustration-circle.tiny {
          width: 100px;
          height: 100px;
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .auth-features {
          margin-top: 48px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          z-index: 1;
        }
        
        .auth-feature {
          display: flex;
          align-items: center;
          gap: 12px;
          color: rgba(255, 255, 255, 0.8);
          font-size: 1rem;
        }
        
        .feature-icon {
          font-size: 1.5rem;
        }
        
        .auth-right {
          flex: 1.2;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
          background: var(--bg-primary);
        }
        
        .auth-form-container {
          width: 100%;
          max-width: 520px;
          background: var(--bg-card);
          padding: 40px;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
        }
        
        .auth-form-header {
          text-align: center;
          margin-bottom: 28px;
        }
        
        .auth-form-header h2 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 8px;
        }
        
        .auth-form-header p {
          color: var(--text-secondary);
        }
        
        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }
        
        .auth-form {
          margin-bottom: 24px;
        }
        
        .auth-footer {
          text-align: center;
          color: var(--text-secondary);
        }
        
        .auth-footer a {
          color: var(--primary-500);
          font-weight: 600;
        }
        
        @media (max-width: 768px) {
          .auth-container {
            flex-direction: column;
          }
          
          .auth-left {
            padding: 32px;
            min-height: 200px;
          }
          
          .auth-features {
            display: none;
          }
          
          .auth-right {
            padding: 32px 24px;
          }
          
          .auth-form-container {
            padding: 28px 20px;
          }
          
          .form-row {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </>
    );
}
