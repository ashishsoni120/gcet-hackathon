import { useState, useEffect } from 'react';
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

export default function Analytics() {
    const { user, isAdmin } = useAuth();
    const [loading, setLoading] = useState(true);
    const [analyticsData, setAnalyticsData] = useState(null);
    const [timeRange, setTimeRange] = useState('6months');

    useEffect(() => {
        fetchAnalytics();
    }, [timeRange]);

    const fetchAnalytics = async () => {
        setLoading(true);
        try {
            // For demo, we'll generate sample data
            // In production, this would come from an API endpoint
            const sampleData = generateSampleData();
            setAnalyticsData(sampleData);
        } catch (err) {
            console.error('Analytics fetch error:', err);
        } finally {
            setLoading(false);
        }
    };

    const generateSampleData = () => {
        const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];

        return {
            attendanceTrend: {
                labels: months,
                present: [18, 20, 19, 21, 17, 20],
                absent: [2, 1, 2, 0, 4, 1],
                halfDay: [2, 1, 1, 1, 1, 1]
            },
            leaveDistribution: {
                paid: 5,
                sick: 2,
                unpaid: 1
            },
            weeklyHours: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
                hours: [8.5, 9.2, 8.0, 8.8, 7.5]
            },
            monthlyComparison: {
                labels: months,
                thisYear: [160, 168, 165, 172, 155, 170],
                lastYear: [155, 162, 158, 165, 150, 165]
            },
            summary: {
                totalWorkDays: 126,
                totalPresent: 115,
                totalAbsent: 6,
                totalLeaves: 5,
                avgHoursPerDay: 8.2,
                attendanceRate: 91.3,
                punctualityRate: 94.5,
                overtimeHours: 24
            }
        };
    };

    // Chart options
    const lineChartOptions = {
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
                titleFont: { family: 'Inter', size: 14 },
                bodyFont: { family: 'Inter', size: 12 },
                cornerRadius: 8
            }
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { font: { family: 'Inter', size: 12 } }
            },
            y: {
                grid: { color: 'rgba(0,0,0,0.05)' },
                ticks: { font: { family: 'Inter', size: 12 } }
            }
        }
    };

    const barChartOptions = {
        ...lineChartOptions,
        plugins: {
            ...lineChartOptions.plugins,
            legend: { display: false }
        }
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
            legend: {
                position: 'bottom',
                labels: {
                    usePointStyle: true,
                    padding: 20,
                    font: { family: 'Inter', size: 12 }
                }
            }
        }
    };

    // Chart data
    const attendanceChartData = {
        labels: analyticsData?.attendanceTrend.labels || [],
        datasets: [
            {
                label: 'Present',
                data: analyticsData?.attendanceTrend.present || [],
                borderColor: '#10b981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Absent',
                data: analyticsData?.attendanceTrend.absent || [],
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                fill: true,
                tension: 0.4
            },
            {
                label: 'Half Day',
                data: analyticsData?.attendanceTrend.halfDay || [],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                fill: true,
                tension: 0.4
            }
        ]
    };

    const leaveChartData = {
        labels: ['Paid Leave', 'Sick Leave', 'Unpaid Leave'],
        datasets: [{
            data: [
                analyticsData?.leaveDistribution.paid || 0,
                analyticsData?.leaveDistribution.sick || 0,
                analyticsData?.leaveDistribution.unpaid || 0
            ],
            backgroundColor: [
                'rgba(16, 185, 129, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(107, 114, 128, 0.8)'
            ],
            borderWidth: 0,
            hoverOffset: 10
        }]
    };

    const hoursChartData = {
        labels: analyticsData?.weeklyHours.labels || [],
        datasets: [{
            label: 'Hours',
            data: analyticsData?.weeklyHours.hours || [],
            backgroundColor: [
                'rgba(59, 130, 246, 0.8)',
                'rgba(99, 102, 241, 0.8)',
                'rgba(139, 92, 246, 0.8)',
                'rgba(168, 85, 247, 0.8)',
                'rgba(192, 132, 252, 0.8)'
            ],
            borderRadius: 8,
            borderSkipped: false
        }]
    };

    const comparisonChartData = {
        labels: analyticsData?.monthlyComparison.labels || [],
        datasets: [
            {
                label: 'This Year',
                data: analyticsData?.monthlyComparison.thisYear || [],
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#3b82f6',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5
            },
            {
                label: 'Last Year',
                data: analyticsData?.monthlyComparison.lastYear || [],
                borderColor: '#94a3b8',
                backgroundColor: 'rgba(148, 163, 184, 0.1)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#94a3b8',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                borderDash: [5, 5]
            }
        ]
    };

    if (loading) {
        return (
            <Layout title="Analytics">
                <div className="flex items-center justify-center" style={{ height: '60vh' }}>
                    <div className="spinner"></div>
                </div>
            </Layout>
        );
    }

    return (
        <Layout title="Analytics">
            {/* Header */}
            <div className="analytics-header animate-fadeInUp">
                <div className="header-content">
                    <h2>📊 Performance Analytics</h2>
                    <p>Track your work patterns and performance metrics</p>
                </div>
                <div className="time-filter">
                    {['3months', '6months', '1year'].map((range) => (
                        <button
                            key={range}
                            className={`filter-btn ${timeRange === range ? 'active' : ''}`}
                            onClick={() => setTimeRange(range)}
                        >
                            {range === '3months' ? '3 Months' : range === '6months' ? '6 Months' : '1 Year'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Summary Stats */}
            <div className="stats-row animate-fadeInUp stagger-1" style={{ opacity: 0 }}>
                <div className="stat-card-mini">
                    <div className="stat-icon green">✅</div>
                    <div className="stat-details">
                        <span className="stat-value">{analyticsData?.summary.attendanceRate}%</span>
                        <span className="stat-label">Attendance Rate</span>
                    </div>
                    <div className="stat-trend positive">↑ 2.3%</div>
                </div>

                <div className="stat-card-mini">
                    <div className="stat-icon blue">⏰</div>
                    <div className="stat-details">
                        <span className="stat-value">{analyticsData?.summary.avgHoursPerDay}h</span>
                        <span className="stat-label">Avg Hours/Day</span>
                    </div>
                    <div className="stat-trend positive">↑ 0.5h</div>
                </div>

                <div className="stat-card-mini">
                    <div className="stat-icon purple">🎯</div>
                    <div className="stat-details">
                        <span className="stat-value">{analyticsData?.summary.punctualityRate}%</span>
                        <span className="stat-label">Punctuality</span>
                    </div>
                    <div className="stat-trend positive">↑ 1.2%</div>
                </div>

                <div className="stat-card-mini">
                    <div className="stat-icon orange">⚡</div>
                    <div className="stat-details">
                        <span className="stat-value">{analyticsData?.summary.overtimeHours}h</span>
                        <span className="stat-label">Overtime</span>
                    </div>
                    <div className="stat-trend neutral">→ Same</div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="charts-grid">
                {/* Attendance Trend */}
                <div className="chart-card large animate-fadeInUp stagger-2" style={{ opacity: 0 }}>
                    <div className="chart-header">
                        <div>
                            <h3>📈 Attendance Trend</h3>
                            <p>Monthly attendance breakdown</p>
                        </div>
                    </div>
                    <div className="chart-body">
                        <Line data={attendanceChartData} options={lineChartOptions} />
                    </div>
                </div>

                {/* Leave Distribution */}
                <div className="chart-card animate-fadeInUp stagger-3" style={{ opacity: 0 }}>
                    <div className="chart-header">
                        <div>
                            <h3>🥧 Leave Distribution</h3>
                            <p>Leave types breakdown</p>
                        </div>
                    </div>
                    <div className="chart-body doughnut">
                        <Doughnut data={leaveChartData} options={doughnutOptions} />
                        <div className="doughnut-center">
                            <span className="center-value">{analyticsData?.leaveDistribution.paid + analyticsData?.leaveDistribution.sick + analyticsData?.leaveDistribution.unpaid}</span>
                            <span className="center-label">Total</span>
                        </div>
                    </div>
                </div>

                {/* Weekly Hours */}
                <div className="chart-card animate-fadeInUp stagger-4" style={{ opacity: 0 }}>
                    <div className="chart-header">
                        <div>
                            <h3>📊 Weekly Hours</h3>
                            <p>Average hours by day</p>
                        </div>
                    </div>
                    <div className="chart-body">
                        <Bar data={hoursChartData} options={barChartOptions} />
                    </div>
                </div>

                {/* Year Comparison */}
                <div className="chart-card large animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                    <div className="chart-header">
                        <div>
                            <h3>📉 Year-over-Year Comparison</h3>
                            <p>Monthly working hours comparison</p>
                        </div>
                    </div>
                    <div className="chart-body">
                        <Line data={comparisonChartData} options={lineChartOptions} />
                    </div>
                </div>
            </div>

            {/* Insights Section */}
            <div className="insights-section animate-fadeInUp stagger-5" style={{ opacity: 0 }}>
                <h3>💡 AI Insights</h3>
                <div className="insights-grid">
                    <div className="insight-card positive">
                        <span className="insight-icon">🌟</span>
                        <div className="insight-content">
                            <h4>Great Attendance!</h4>
                            <p>Your attendance rate of {analyticsData?.summary.attendanceRate}% is above the company average of 89%.</p>
                        </div>
                    </div>
                    <div className="insight-card neutral">
                        <span className="insight-icon">💡</span>
                        <div className="insight-content">
                            <h4>Work-Life Balance</h4>
                            <p>You're averaging {analyticsData?.summary.avgHoursPerDay} hours/day. Consider taking breaks to maintain productivity.</p>
                        </div>
                    </div>
                    <div className="insight-card positive">
                        <span className="insight-icon">🎯</span>
                        <div className="insight-content">
                            <h4>Punctuality Champion</h4>
                            <p>With {analyticsData?.summary.punctualityRate}% punctuality, you're among the top 10% of employees!</p>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
        .analytics-header {
          background: var(--premium-gradient);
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
          color: rgba(255, 255, 255, 0.8);
        }
        
        .time-filter {
          display: flex;
          gap: 8px;
          background: rgba(255, 255, 255, 0.1);
          padding: 4px;
          border-radius: var(--radius-lg);
        }
        
        .filter-btn {
          padding: 8px 16px;
          border: none;
          background: transparent;
          color: rgba(255, 255, 255, 0.7);
          border-radius: var(--radius-md);
          cursor: pointer;
          font-weight: 500;
          font-family: inherit;
          transition: all 0.2s ease;
        }
        
        .filter-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }
        
        .filter-btn.active {
          background: white;
          color: var(--primary-600);
        }
        
        .stats-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          margin-bottom: 24px;
        }
        
        .stat-card-mini {
          background: var(--bg-card);
          border-radius: var(--radius-lg);
          padding: 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          box-shadow: var(--shadow-card);
        }
        
        .stat-icon {
          width: 48px;
          height: 48px;
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
        }
        
        .stat-icon.green { background: #dcfce7; }
        .stat-icon.blue { background: #dbeafe; }
        .stat-icon.purple { background: #f3e8ff; }
        .stat-icon.orange { background: #fed7aa; }
        
        .stat-details {
          flex: 1;
          display: flex;
          flex-direction: column;
        }
        
        .stat-value {
          font-size: 1.5rem;
          font-weight: 700;
          color: var(--text-primary);
        }
        
        .stat-label {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .stat-trend {
          font-size: 0.75rem;
          font-weight: 600;
          padding: 4px 8px;
          border-radius: var(--radius-full);
        }
        
        .stat-trend.positive {
          background: #dcfce7;
          color: #166534;
        }
        
        .stat-trend.negative {
          background: #fee2e2;
          color: #991b1b;
        }
        
        .stat-trend.neutral {
          background: #e5e7eb;
          color: #4b5563;
        }
        
        .charts-grid {
          display: grid;
          grid-template-columns: 2fr 1fr;
          gap: 20px;
          margin-bottom: 24px;
        }
        
        .chart-card {
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-card);
        }
        
        .chart-card.large {
          grid-column: span 2;
        }
        
        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }
        
        .chart-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          margin-bottom: 4px;
          color: var(--text-primary);
        }
        
        .chart-header p {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .chart-body {
          height: 280px;
          position: relative;
        }
        
        .chart-body.doughnut {
          height: 240px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        
        .doughnut-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          text-align: center;
        }
        
        .center-value {
          display: block;
          font-size: 2rem;
          font-weight: 800;
          color: var(--text-primary);
        }
        
        .center-label {
          font-size: 0.8125rem;
          color: var(--text-secondary);
        }
        
        .insights-section {
          background: var(--bg-card);
          border-radius: var(--radius-xl);
          padding: 24px;
          box-shadow: var(--shadow-card);
        }
        
        .insights-section h3 {
          font-size: 1.25rem;
          font-weight: 600;
          margin-bottom: 20px;
          color: var(--text-primary);
        }
        
        .insights-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
        }
        
        .insight-card {
          padding: 20px;
          border-radius: var(--radius-lg);
          display: flex;
          gap: 16px;
        }
        
        .insight-card.positive {
          background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
          border: 1px solid #a7f3d0;
        }
        
        .insight-card.neutral {
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          border: 1px solid #bae6fd;
        }
        
        .insight-card.negative {
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          border: 1px solid #fecaca;
        }
        
        .insight-icon {
          font-size: 2rem;
        }
        
        .insight-content h4 {
          font-size: 1rem;
          font-weight: 600;
          margin-bottom: 4px;
          color: #111827;
        }
        
        .insight-content p {
          font-size: 0.875rem;
          color: #374151;
          line-height: 1.5;
        }
        
        @media (max-width: 1024px) {
          .charts-grid {
            grid-template-columns: 1fr;
          }
          
          .chart-card.large {
            grid-column: span 1;
          }
          
          .stats-row {
            grid-template-columns: repeat(2, 1fr);
          }
          
          .insights-grid {
            grid-template-columns: 1fr;
          }
        }
        
        @media (max-width: 768px) {
          .analytics-header {
            flex-direction: column;
            text-align: center;
            gap: 20px;
          }
          
          .stats-row {
            grid-template-columns: 1fr;
          }
          
          .stat-card-mini {
            padding: 16px;
          }
          
          .time-filter {
            flex-wrap: wrap;
            justify-content: center;
          }
        }
      `}</style>
        </Layout>
    );
}
