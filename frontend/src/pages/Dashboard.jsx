import React, { useState, useEffect } from 'react';
import { dashboardAPI, salesAPI } from '../api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import './Dashboard.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState(null);
  const [salesTrends, setSalesTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [statsRes, activityRes, trendsRes] = await Promise.all([
        dashboardAPI.getStats(),
        dashboardAPI.getRecentActivity(),
        salesAPI.getTrends()
      ]);
      
      setStats(statsRes.data);
      setRecentActivity(activityRes.data);
      setSalesTrends(trendsRes.data);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Chart configurations
  const salesTrendData = {
    labels: salesTrends.map(item => new Date(item.date).toLocaleDateString()),
    datasets: [
      {
        label: 'Daily Sales ($)',
        data: salesTrends.map(item => item.total_sales),
        borderColor: '#3b82f6',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4,
        fill: true,
      }
    ]
  };

  const inventoryStatusData = {
    labels: ['In Stock', 'Low Stock'],
    datasets: [
      {
        data: [
          (stats?.total_products || 0) - (stats?.low_stock_count || 0),
          stats?.low_stock_count || 0
        ],
        backgroundColor: ['#10b981', '#ef4444'],
        borderWidth: 0,
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
    },
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>MarketPulse Dashboard</h1>
        <p className="dashboard-subtitle">Real-time insights for your retail business</p>
      </div>

      {/* Key Metrics */}
      <div className="metrics-grid">
        <div className="metric-card sales">
          <div className="metric-icon">💰</div>
          <div className="metric-content">
            <h3>Total Sales</h3>
            <p className="metric-value">${stats?.total_sales?.toLocaleString() || 0}</p>
            <span className="metric-label">All time</span>
          </div>
        </div>

        <div className="metric-card orders">
          <div className="metric-icon">📦</div>
          <div className="metric-content">
            <h3>Total Orders</h3>
            <p className="metric-value">{stats?.total_orders || 0}</p>
            <span className="metric-label">Completed</span>
          </div>
        </div>

        <div className="metric-card products">
          <div className="metric-icon">🏷️</div>
          <div className="metric-content">
            <h3>Products</h3>
            <p className="metric-value">{stats?.total_products || 0}</p>
            <span className="metric-label">In inventory</span>
          </div>
        </div>

        <div className="metric-card rating">
          <div className="metric-icon">⭐</div>
          <div className="metric-content">
            <h3>Rating</h3>
            <p className="metric-value">{stats?.average_rating || 0}/5</p>
            <span className="metric-label">Average</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        <div className="chart-card">
          <h3>Sales Trends</h3>
          {salesTrends.length > 0 ? (
            <div className="chart-container">
              <Line data={salesTrendData} options={chartOptions} />
            </div>
          ) : (
            <div className="no-data">
              <p>No sales data available</p>
              <button onClick={() => window.location.href = '/sales'}>Upload Sales Data</button>
            </div>
          )}
        </div>

        <div className="chart-card">
          <h3>Inventory Status</h3>
          {stats?.total_products > 0 ? (
            <div className="chart-container">
              <Doughnut data={inventoryStatusData} options={chartOptions} />
            </div>
          ) : (
            <div className="no-data">
              <p>No inventory data available</p>
              <button onClick={() => window.location.href = '/inventory'}>Add Products</button>
            </div>
          )}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="activity-section">
        <h3>Recent Activity</h3>
        <div className="activity-grid">
          <div className="activity-card">
            <h4>Recent Sales</h4>
            <div className="activity-list">
              {recentActivity?.recent_sales?.length > 0 ? (
                recentActivity.recent_sales.map((sale) => (
                  <div key={sale.id} className="activity-item">
                    <span className="activity-text">{sale.product_name}</span>
                    <span className="activity-value">${sale.total_price}</span>
                  </div>
                ))
              ) : (
                <p className="no-activity">No recent sales</p>
              )}
            </div>
          </div>

          <div className="activity-card">
            <h4>Inventory Alerts</h4>
            <div className="activity-list">
              {recentActivity?.recent_inventory?.filter(item => item.is_low_stock).length > 0 ? (
                recentActivity.recent_inventory
                  .filter(item => item.is_low_stock)
                  .map((item) => (
                    <div key={item.id} className="activity-item alert">
                      <span className="activity-text">{item.product_name}</span>
                      <span className="activity-value low-stock">
                        {item.stock_level} left
                      </span>
                    </div>
                  ))
              ) : (
                <p className="no-activity">All items in stock</p>
              )}
            </div>
          </div>

          <div className="activity-card">
            <h4>Recent Feedback</h4>
            <div className="activity-list">
              {recentActivity?.recent_feedback?.length > 0 ? (
                recentActivity.recent_feedback.map((feedback) => (
                  <div key={feedback.id} className="activity-item">
                    <span className="activity-text">{feedback.customer_name}</span>
                    <span className="activity-value">
                      {'⭐'.repeat(feedback.rating)}
                    </span>
                  </div>
                ))
              ) : (
                <p className="no-activity">No recent feedback</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;