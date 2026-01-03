import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import Head from 'next/head';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const { login, isAuthenticated, loading } = useAuth();
  const { success, error } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, loading, router]);

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    const result = await login(email, password);
    setIsLoading(false);

    if (result.success) {
      success('Welcome back!');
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
        <title>Login - Dayflow HRMS</title>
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
              <span className="feature-icon">📅</span>
              <span>Track Attendance</span>
            </div>
            <div className="auth-feature animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
              <span className="feature-icon">🏖️</span>
              <span>Manage Leaves</span>
            </div>
            <div className="auth-feature animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
              <span className="feature-icon">💰</span>
              <span>View Payroll</span>
            </div>
          </div>
        </div>

        <div className="auth-right">
          <div className="auth-form-container animate-scaleIn">
            <div className="auth-form-header">
              <h2>Welcome Back</h2>
              <p>Sign in to continue to Dayflow</p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                />
                {errors.email && <div className="form-error">{errors.email}</div>}
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input
                  type="password"
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                />
                {errors.password && <div className="form-error">{errors.password}</div>}
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg w-full"
                disabled={isLoading}
              >
                {isLoading ? 'Signing in...' : 'Sign In'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Don't have an account? <Link href="/register">Create one</Link></p>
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
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 48px;
          background: var(--bg-primary);
        }
        
        .auth-form-container {
          width: 100%;
          max-width: 420px;
          background: var(--bg-card);
          padding: 48px;
          border-radius: var(--radius-xl);
          box-shadow: var(--shadow-xl);
        }
        
        .auth-form-header {
          text-align: center;
          margin-bottom: 32px;
        }
        
        .auth-form-header h2 {
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 8px;
        }
        
        .auth-form-header p {
          color: var(--text-secondary);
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
            padding: 24px;
            min-height: 200px;
          }
          
          .auth-logo {
            width: 60px;
            height: 60px;
            font-size: 1.75rem;
            margin-bottom: 16px;
          }
          
          .auth-title {
            font-size: 1.75rem;
          }
          
          .auth-tagline {
            font-size: 0.9375rem;
          }
          
          .auth-features {
            display: none;
          }
          
          .auth-right {
            padding: 24px 16px;
            flex: none;
          }
          
          .auth-form-container {
            padding: 24px 20px;
            border-radius: 16px;
          }
          
          .auth-form-header h2 {
            font-size: 1.5rem;
          }
          
          .auth-form-header {
            margin-bottom: 24px;
          }
        }
        
        @media (max-width: 480px) {
          .auth-left {
            padding: 20px;
            min-height: 160px;
          }
          
          .auth-logo {
            width: 50px;
            height: 50px;
            font-size: 1.5rem;
            border-radius: 12px;
          }
          
          .auth-title {
            font-size: 1.5rem;
          }
          
          .auth-form-container {
            padding: 20px 16px;
          }
          
          .auth-form-header h2 {
            font-size: 1.25rem;
          }
        }
      `}</style>
    </>
  );
}
