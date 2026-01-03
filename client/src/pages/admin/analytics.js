import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '@/components/layout/Layout';
import { useAuth } from '@/context/AuthContext';
import api from '@/utils/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

// Register ChartJS components
ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function AdminAnalytics() {
    const { isAdmin } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [analyticsData, setAnalyticsData] = useState(null);

    useEffect(() => {
        if (!isAdmin) {
            router.push('/dashboard');
            return;
        }
        fetchAnalytics();
    }, [isAdmin, router]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            // Generate sample company-wide data
            const sampleData = generateCompanyData();
            setAnalyticsData(sampleData);
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const generateCompanyData = () => {
        const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];
        const departments = ['Engineering', 'Marketing', 'HR', 'Sales', 'Design'];

        return {
            companyAttendance: {
                labels: months,
                rate: [92, 94, 91, 95, 88, 93]
            },
            departmentPerformance: {
                labels: departments,
                attendance: [95, 91, 98, 89, 93],
                punctuality: [92, 88, 96, 85, 91]
            },
            leaveStats: {
                approved: 45,
                pending: 8,
                rejected: 12
            },
            employeeGrowth: {
                labels: months,
                count: [42, 45, 48, 52, 55, 58]
            },
            topPerformers: [
                { name: 'John Doe', dept: 'Engineering', score: 98 },
                { name: 'Jane Smith', dept: 'Marketing', score: 96 },
                { name: 'Mike Johnson', dept: 'Design', score: 95 },
                { name: 'Sarah Wilson', dept: 'HR', score: 94 },
                { name: 'David Brown', dept: 'Sales', score: 92 }
            ],
            summary: {
                totalEmployees: 58,
                avgAttendance: 92.3,
                totalLeaves: 65,
                avgWorkHours: 8.4,
                newJoiners: 6,
                attrition: 2
            }
        };
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: { family: 'Inter', size: 12 }
                }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.9)',
                padding: 12,
                cornerRadius: 8
            }
        },
        scales: {
            x: { grid: { display: false } },
            y: { grid: { color: 'rgba(0,0,0,0.05)' } }
        }
    };

    const attendanceChartData = {
        labels: analyticsData?.companyAttendance.labels || [],
        datasets: [{
            label: 'Attendance Rate (%)',
            data: analyticsData?.companyAttendance.rate || [],
            borderColor: '#3b82f6',
            backgroundColor: 'rgba(59, 130, 246, 0.1)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#3b82f6',
            pointBorderColor: '#fff',
            pointBorderWidth: 2,
            pointRadius: 6
        }]
    };

    const departmentChartData = {
        labels: analyticsData?.departmentPerformance.labels || [],
        datasets: [
            {
                label: 'Attendance',
                data: analyticsData?.departmentPerformance.attendance || [],
                backgroundColor: 'rgba(16, 185, 129, 0.8)',
                borderRadius: 6
            },
            {
                label: 'Punctuality',
                data: analyticsData?.departmentPerformance.punctuality || [],
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderRadius: 6
            }
        ]
    };

    const leaveChartData = {
        labels: ['Approved', 'Pending', 'Rejected'],
        datasets: [{
            data: [
                analyticsData?.leaveStats.approved || 0,
                analyticsData?.leaveStats.pending || 0,
                analyticsData?.leaveStats.rejected || 0
            ],
            backgroundColor: [
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(239, 68, 68, 0.8)'
            ],
            borderWidth: 0,
            hoverOffset: 10
        }]
    };

    const growthChartData = {
        labels: analyticsData?.employeeGrowth.labels || [],
        datasets: [{
            label: 'Total Employees',
            data: analyticsData?.employeeGrowth.count || [],
            borderColor: '#8b5cf6',
            backgroundColor: 'rgba(139, 92, 246, 0.1)',
            fill: true,
            tension: 0.4
        }]
    };

    if (loading) {
        return (
            <Layout title="Company Analytics">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Company Analytics">
            {/* Header */}
            <div className="admin-header animate-fadeInUp">
                <div className="header-content">
                    <h2>🏢 Company Analytics</h2>
                    <p>Organization-wide performance metrics</p>
                </div>
                <div className="header-badge">
                    <span className="badge-icon">👥</span>
                    <span className="badge-text">{analyticsData?.summary.totalEmployees} Employees</span>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="kpi-grid animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                <div className="kpi-card">
                    <div className="kpi-icon green">📊</div>
                    <div className="kpi-value">{analyticsData?.summary.avgAttendance}%</div>
                    <div className="kpi-label">Avg Attendance</div>
                    <div className="kpi-change positive">↑ 2.1% from last month</div>
                </div>

                <div className="kpi-card">
                    <div className="kpi-icon blue">⏰</div>
                    <div className="kpi-value">{analyticsData?.summary.avgWorkHours}h</div>
                    <div className="kpi-label">Avg Work Hours</div>
                    <div className="kpi-change positive">↑ 0.3h increase</div>
                </div>

                <div className="kpi-card">
                    <div className="kpi-icon purple">🎉</div>
                    <div className="kpi-value">+{analyticsData?.summary.newJoiners}</div>
                    <div className="kpi-label">New Joiners</div>
                    <div className="kpi-change neutral">This month</div>
                </div>

                <div className="kpi-card">
                    <div className="kpi-icon orange">📋</div>
                    <div className="kpi-value">{analyticsData?.summary.totalLeaves}</div>
                    <div className="kpi-label">Total Leaves</div>
                    <div className="kpi-change neutral">This quarter</div>
                </div>
            </div>

            {/* Charts */}
            <div className="charts-row">
                <div className="chart-card animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="chart-title">📈 Attendance Trend</div>
                    <div className="chart-container">
                        <Line data={attendanceChartData} options={chartOptions} />
                    </div>
                </div>

                <div className="chart-card animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="chart-title">🏢 Department Performance</div>
                    <div className="chart-container">
                        <Bar data={departmentChartData} options={{ ...chartOptions, plugins: { ...chartOptions.plugins, legend: { display: true } } }} />
                    </div>
                </div>
            </div>

            <div className="charts-row">
                <div className="chart-card small animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="chart-title">📝 Leave Requests</div>
                    <div className="chart-container doughnut">
                        <Doughnut
                            data={leaveChartData}
                            options={{
                                responsive: true,
                                maintainAspectRatio: false,
                                cutout: '70%',
                                plugins: {
                                    legend: { position: 'bottom', labels: { usePointStyle: true, padding: 15 } }
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="chart-card animate-fadeInUp stagger-4" style={{ opacity: 0, flex: 1 }}>
                    <div className="chart-title">📈 Employee Growth</div>
                    <div className="chart-container">
                        <Line data={growthChartData} options={chartOptions} />
                    </div>
                </div>

                <div className="chart-card small animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                    <div className="chart-title">🏆 Top Performers</div>
                    <div className="performers-list">
                        {analyticsData?.topPerformers.map((performer, index) => (
                            <div key={index} className="performer-item">
                                <span className="performer-rank">{index + 1}</span>
                                <div className="performer-info">
                                    <span className="performer-name">{performer.name}</span>
                                    <span className="performer-dept">{performer.dept}</span>
                                </div>
                                <div className="performer-score">
                                    <div className="score-bar">
                                        <div className="score-fill" style={{ width: `${performer.score}%` }}></div>
                                    </div>
                                    <span className="score-value">{performer.score}%</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <style jsx>{`
        .admin-header {
          background: linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%);
          border-radius: var(--radius-xl);
          padding: 32px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: white;
        }
        
        .header-content h2 {
          font-size: 1.75rem;
          font-weight: 700;
          color: white;
          margin-bottom: 4px;
        }
        
        .header-content p {
          color: rgba(255, 255, 255, 0.7);
        }
        
        .header-badge {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(255, 255, 255, 0.1);
          padding: 12px 24px;
          border-radius: var(--radius-full);
        }
        
        .badge-icon {
          font-size: 1.5rem;
        }
        
        .badge-text {
          font-weight: 600;
          font-size: 1.125rem;
        }
        
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 24px;
        }
        
        .kpi-card {
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-card);
          text-align: center;
        }
        
        .kpi-icon {
          width: 56px;
          height: 56px;
          margin: 0 auto 16px;
          border-radius: var(--radius-lg);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.75rem;
        }
        
        .kpi-icon.green { background: #dcfce7; }
        .kpi-icon.blue { background: #dbeafe; }
        .kpi-icon.purple { background: #f3e8ff; }
        .kpi-icon.orange { background: #fed7aa; }
        
        .kpi-value {
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
          margin-bottom: 4px;
        }
        
        .kpi-label {
          font-size: 0.9375rem;
          color: var(--text-secondary);
          margin-bottom: 12px;
        }
        
        .kpi-change {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: var(--radius-full);
          display: inline-block;
        }
        
        .kpi-change.positive {
          background: #dcfce7;
          color: #166534;
        }
        
        .kpi-change.neutral {
          background: #e5e7eb;
          color: #4b5563;
        }
        
        .charts-row {
          display: flex;
          gap: 20px;
          margin-bottom: 20px;
        }
        
        .chart-card {
          flex: 1;
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-card);
        }
        
        .chart-card.small {
          flex: 0 0 300px;
        }
        
        .chart-title {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--text-primary);
          margin-bottom: 20px;
        }
        
        .chart-container {
          height: 280px;
        }
        
        .chart-container.doughnut {
          height: 220px;
        }
        
        .performers-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        
        .performer-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: var(--gray-50);
          border-radius: var(--radius-md);
        }
        
        .performer-rank {
          width: 28px;
          height: 28px;
          background: var(--primary-500);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 0.875rem;
        }
        
        .performer-info {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        
        .performer-name {
          font-weight: 600;
          font-size: 0.9375rem;
          color: var(--text-primary);
        }
        
        .performer-dept {
          font-size: 0.75rem;
          color: var(--text-secondary);
        }
        
        .performer-score {
          display: flex;
          align-items: center;
          gap: 8px;
        }
        
        .score-bar {
          width: 60px;
          height: 6px;
          background: var(--gray-200);
          border-radius: 3px;
          overflow: hidden;
        }
        
        .score-fill {
          height: 100%;
          background: var(--success);
          border-radius: 3px;
        }
        
        .score-value {
          font-size: 0.8125rem;
          font-weight: 600;
          color: var(--success);
        }
        
        @media (max-width: 1024px) {
          .kpi-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .charts-row {
            flex-direction: column;
          }
          
          .chart-card.small {
            flex: 1;
          }
        }
        
        @media (max-width: 768px) {
          .admin-header {
            flex-direction: column;
            text-align: center;
            gap: 16px;
          }
          
          .kpi-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
        </Layout>
    );
}
