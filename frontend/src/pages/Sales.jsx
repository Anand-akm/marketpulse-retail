import React, { useState, useEffect } from 'react';
import { salesAPI } from '../api';
import { Line, Bar } from 'react-chartjs-2';
import './Sales.css';

function Sales() {
  const [salesData, setSalesData] = useState([]);
  const [salesTrends, setSalesTrends] = useState([]);
  const [file, setFile] = useState(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    loadSalesData();
  }, []);

  const loadSalesData = async () => {
    try {
      const [salesRes, trendsRes] = await Promise.all([
        salesAPI.getAll(),
        salesAPI.getTrends(startDate, endDate)
      ]);
      setSalesData(salesRes.data);
      setSalesTrends(trendsRes.data);
    } catch (error) {
      console.error('Error loading sales data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      setUploadMessage('Please select a CSV file');
      return;
    }

    setUploading(true);
    try {
      const response = await salesAPI.uploadCSV(file);
      setUploadMessage(`✅ ${response.data.message}`);
      setFile(null);
      // Reload data after successful upload
      await loadSalesData();
    } catch (error) {
      setUploadMessage(`❌ Error: ${error.response?.data?.detail || 'Upload failed'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDateFilter = () => {
    loadSalesData();
  };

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
      },
      {
        label: 'Quantity Sold',
        data: salesTrends.map(item => item.total_quantity),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        tension: 0.4,
        yAxisID: 'y1',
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
      title: {
        display: true,
        text: 'Sales Trends Over Time',
        font: {
          size: 16,
          weight: 'bold'
        }
      }
    },
    scales: {
      y: {
        type: 'linear',
        display: true,
        position: 'left',
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  if (loading) {
    return (
      <div className="sales-page">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading sales data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="sales-page">
      <div className="page-header">
        <h1>Sales Management</h1>
        <p>Upload, track, and analyze your sales data</p>
      </div>

      {/* CSV Upload Section */}
      <div className="upload-section">
        <div className="upload-card">
          <h2>📄 Upload Sales Data</h2>
          <p>Upload a CSV file with your sales data to get started</p>
          
          <form onSubmit={handleFileUpload} className="upload-form">
            <div className="file-input-wrapper">
              <input
                type="file"
                accept=".csv"
                onChange={(e) => setFile(e.target.files[0])}
                className="file-input"
                id="csv-file"
              />
              <label htmlFor="csv-file" className="file-label">
                {file ? file.name : 'Choose CSV File'}
              </label>
            </div>
            
            <button 
              type="submit" 
              disabled={uploading}
              className="upload-btn"
            >
              {uploading ? (
                <>
                  <div className="btn-spinner"></div>
                  Uploading...
                </>
              ) : (
                'Upload Data'
              )}
            </button>
          </form>

          {uploadMessage && (
            <div className={`upload-message ${uploadMessage.includes('✅') ? 'success' : 'error'}`}>
              {uploadMessage}
            </div>
          )}

          <div className="csv-format">
            <h4>Expected CSV Format:</h4>
            <code>date,product_id,product_name,quantity,price,total_price</code>
            <p>Example: 2024-01-15,P001,Laptop,2,999.99,1999.98</p>
          </div>
        </div>
      </div>

      {/* Date Filter Section */}
      <div className="filter-section">
        <div className="filter-card">
          <h3>📅 Filter by Date Range</h3>
          <div className="date-filters">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="date-input"
            />
            <span>to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="date-input"
            />
            <button onClick={handleDateFilter} className="filter-btn">
              Apply Filter
            </button>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      {salesTrends.length > 0 && (
        <div className="charts-section">
          <div className="chart-card">
            <div className="chart-container">
              <Line data={salesTrendData} options={chartOptions} />
            </div>
          </div>
        </div>
      )}

      {/* Sales Table */}
      <div className="table-section">
        <h2>Recent Sales Records</h2>
        {salesData.length > 0 ? (
          <div className="table-container">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product ID</th>
                  <th>Product Name</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {salesData.slice(0, 10).map((sale) => (
                  <tr key={sale.id}>
                    <td>{new Date(sale.date).toLocaleDateString()}</td>
                    <td>{sale.product_id}</td>
                    <td>{sale.product_name}</td>
                    <td>{sale.quantity}</td>
                    <td>${sale.price.toFixed(2)}</td>
                    <td>${sale.total_price.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="no-data">
            <p>No sales data available. Upload a CSV file to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Sales;