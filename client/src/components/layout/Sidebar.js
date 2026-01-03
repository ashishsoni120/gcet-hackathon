import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
    const { user, isAdmin, logout } = useAuth();
    const router = useRouter();

    const employeeLinks = [
        { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { href: '/attendance', label: 'Attendance', icon: '📅' },
        { href: '/leaves', label: 'Leave Requests', icon: '🏖️' },
        { href: '/analytics', label: 'Analytics', icon: '📊' },
        { href: '/profile', label: 'My Profile', icon: '👤' },
    ];

    const adminLinks = [
        { href: '/dashboard', label: 'Dashboard', icon: '🏠' },
        { href: '/admin/employees', label: 'Employees', icon: '👥' },
        { href: '/admin/attendance', label: 'Attendance', icon: '📅' },
        { href: '/admin/leaves', label: 'Leave Approvals', icon: '✅' },
        { href: '/admin/payroll', label: 'Payroll', icon: '💰' },
        { href: '/admin/analytics', label: 'Analytics', icon: '📊' },
        { href: '/profile', label: 'My Profile', icon: '👤' },
    ];

    const links = isAdmin ? adminLinks : employeeLinks;

    return (
        <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
            <div className="sidebar-header">
                <div className="sidebar-logo">D</div>
                <span className="sidebar-brand">Dayflow</span>
                {/* Close button for mobile */}
                <button
                    className="sidebar-close-btn"
                    onClick={onClose}
                    aria-label="Close menu"
                >
                    ✕
                </button>
            </div>

            <nav className="sidebar-nav">
                {links.map((link, index) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={`sidebar-link animate-slideInLeft stagger-${index + 1} ${router.pathname === link.href ? 'active' : ''
                            }`}
                        style={{ opacity: 0 }}
                    >
                        <span className="sidebar-link-icon">{link.icon}</span>
                        <span>{link.label}</span>
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                <button
                    onClick={logout}
                    className="logout-btn"
                >
                    <span className="sidebar-link-icon">🚪</span>
                    <span>Logout</span>
                </button>
            </div>

            <style jsx>{`
        .sidebar-close-btn {
          display: none;
          width: 32px;
          height: 32px;
          border: none;
          background: rgba(255, 255, 255, 0.1);
          color: white;
          border-radius: 8px;
          cursor: pointer;
          font-size: 1rem;
          margin-left: auto;
          align-items: center;
          justify-content: center;
        }

        .logout-btn {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 16px;
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 10px;
          color: #fca5a5;
          font-size: 0.9375rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
          text-align: left;
          font-family: inherit;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: rgba(239, 68, 68, 0.5);
          color: #fecaca;
        }

        @media (max-width: 768px) {
          .sidebar-close-btn {
            display: flex;
          }
        }
      `}</style>
        </aside>
    );
}
