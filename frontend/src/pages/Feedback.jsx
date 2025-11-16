import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import './Feedback.css';

function Feedback() {
  const [feedbacks, setFeedbacks] = useState([]);
  const [summary, setSummary] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    customer_name: '',
    product_id: '',
    product_name: '',
    rating: '5',
    comment: '',
    date: new Date().toISOString().split('T')[0],
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [feedbacksRes, summaryRes] = await Promise.all([
        feedbackAPI.getAll(),
        feedbackAPI.getSummary(),
      ]);
      setFeedbacks(feedbacksRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching feedback:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await feedbackAPI.create({
        ...formData,
        rating: parseInt(formData.rating),
      });
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error submitting feedback:', error);
      alert('Failed to submit feedback');
    }
  };

  const resetForm = () => {
    setFormData({
      customer_name: '',
      product_id: '',
      product_name: '',
      rating: '5',
      comment: '',
      date: new Date().toISOString().split('T')[0],
    });
    setShowForm(false);
  };

  const renderStars = (rating) => {
    return '★'.repeat(rating) + '☆'.repeat(5 - rating);
  };

  return (
    <div className="feedback">
      <div className="feedback-header">
        <h1>Customer Feedback</h1>
        <button className="btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : 'Add Feedback'}
        </button>
      </div>

      {summary && (
        <div className="feedback-summary">
          <h2>Feedback Summary</h2>
          <div className="summary-stats">
            <div className="stat-card">
              <div className="stat-value">{summary.average_rating.toFixed(1)}</div>
              <div className="stat-label">Average Rating</div>
              <div className="stat-stars">{renderStars(Math.round(summary.average_rating))}</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{summary.total_feedback}</div>
              <div className="stat-label">Total Feedback</div>
            </div>
          </div>
          <div className="rating-distribution">
            <h3>Rating Distribution</h3>
            {[5, 4, 3, 2, 1].map(rating => {
              const count = summary.rating_distribution[String(rating)] || 0;
              const percentage = summary.total_feedback > 0 ? (count / summary.total_feedback) * 100 : 0;
              return (
                <div key={rating} className="distribution-bar">
                  <span className="rating-label">{rating} ★</span>
                  <div className="bar-container">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${percentage}%`
                      }}
                    ></div>
                  </div>
                  <span className="rating-count">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {showForm && (
        <div className="feedback-form">
          <h2>Add New Feedback</h2>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={formData.customer_name}
                  onChange={(e) => setFormData({ ...formData, customer_name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                  required
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Product ID (Optional)</label>
                <input
                  type="text"
                  value={formData.product_id}
                  onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Product Name (Optional)</label>
                <input
                  type="text"
                  value={formData.product_name}
                  onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label>Rating</label>
              <select
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
              >
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Good</option>
                <option value="3">3 - Average</option>
                <option value="2">2 - Poor</option>
                <option value="1">1 - Very Poor</option>
              </select>
            </div>
            <div className="form-group">
              <label>Comment</label>
              <textarea
                value={formData.comment}
                onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
                rows="4"
              ></textarea>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn">Submit</button>
              <button type="button" className="btn btn-danger" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="feedback-list">
        <h2>Recent Feedback</h2>
        {feedbacks.map(feedback => (
          <div key={feedback.id} className="feedback-card">
            <div className="feedback-header-card">
              <div>
                <strong>{feedback.customer_name}</strong>
                {feedback.product_name && <span> - {feedback.product_name}</span>}
              </div>
              <div className="feedback-rating">{renderStars(feedback.rating)}</div>
            </div>
            {feedback.comment && <p className="feedback-comment">{feedback.comment}</p>}
            <div className="feedback-date">{new Date(feedback.date).toLocaleDateString()}</div>
          </div>
        ))}
        {feedbacks.length === 0 && <p className="no-data">No feedback available.</p>}
      </div>
    </div>
  );
}

export default Feedback;
