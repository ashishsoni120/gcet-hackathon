import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import Link from 'next/link';

export default function Topbar({ title, onMenuClick }) {
    const { user } = useAuth();
    const { isDark, toggleTheme } = useTheme();

    const getInitials = (name) => {
        if (!name) return 'U';
        return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    };

    return (
        <header className="topbar">
            <div className="flex items-center gap-3">
                {/* Hamburger menu button - visible on mobile */}
                <button
                    className="mobile-menu-btn"
                    onClick={onMenuClick}
                    aria-label="Toggle menu"
                >
                    ☰
                </button>
                <h1 className="topbar-title">{title}</h1>
            </div>

            <div className="topbar-actions">
                {/* Dark Mode Toggle */}
                <button
                    className="theme-toggle"
                    onClick={toggleTheme}
                    aria-label="Toggle dark mode"
                    title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                >
                    <span className="theme-icon">{isDark ? '☀️' : '🌙'}</span>
                </button>

                <div className="user-info">
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>
                        {user?.profile?.fullName || 'User'}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                        {user?.role}
                    </div>
                </div>

                <Link href="/profile">
                    <div className="topbar-avatar">
                        {user?.profile?.profilePicture ? (
                            <img
                                src={user.profile.profilePicture}
                                alt="Profile"
                                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
                            />
                        ) : (
                            getInitials(user?.profile?.fullName)
                        )}
                    </div>
                </Link>
            </div>

            <style jsx>{`
        .theme-toggle {
          width: 42px;
          height: 42px;
          border: none;
          background: var(--gray-100);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-size: 1.25rem;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
        }
        
        .theme-toggle:hover {
          background: var(--gray-200);
          transform: rotate(20deg);
        }
        
        .theme-icon {
          transition: transform 0.3s ease;
        }
        
        .user-info {
          text-align: right;
          margin-right: 12px;
        }
        
        @media (max-width: 768px) {
          .user-info {
            display: none;
          }
          
          .theme-toggle {
            width: 36px;
            height: 36px;
            font-size: 1rem;
          }
        }
      `}</style>
        </header>
    );
}
