import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/context/AuthContext';
import Head from 'next/head';

export default function Home() {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [isAuthenticated, loading, router]);

  return (
    <>
      <Head>
        <title>Dayflow HRMS - Every workday, perfectly aligned</title>
        <meta name="description" content="Dayflow HRMS - Modern Human Resource Management System for tracking attendance, managing leaves, and handling payroll." />
      </Head>

      <div className="loading-screen">
        <div className="loading-content">
          <div className="logo animate-pulse">D</div>
          <h1>Dayflow</h1>
          <p>Every workday, perfectly aligned.</p>
          <div className="spinner mt-4"></div>
        </div>
      </div>

      <style jsx>{`
        .loading-screen {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--bg-sidebar);
        }

        .loading-content {
          text-align: center;
          color: white;
        }

        .logo {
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

        h1 {
          font-size: 2rem;
          font-weight: 800;
          margin-bottom: 8px;
          color: white;
        }

        p {
          color: rgba(255, 255, 255, 0.7);
          font-size: 1.125rem;
        }

        .mt-4 {
          margin-top: 24px;
        }
      `}</style>
    </>
  );
}
