import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import api from '../api';
import './Inventory.css';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortBy, setSortBy] = useState('name');

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    quantity: '',
    category: '',
    description: ''
  });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await api.get('/inventory/products');
      setProducts(response.data);
    } catch (err) {
      setError('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/inventory/products/${editingProduct.id}`, formData);
      } else {
        await api.post('/inventory/products', formData);
      }
      await fetchProducts();
      resetForm();
      setError('');
    } catch (err) {
      setError(editingProduct ? 'Failed to update product' : 'Failed to add product');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await api.delete(`/inventory/products/${id}`);
        await fetchProducts();
        setError('');
      } catch (err) {
        setError('Failed to delete product');
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      quantity: product.quantity,
      category: product.category,
      description: product.description || ''
    });
    setShowAddForm(true);
  };

  const resetForm = () => {
    setFormData({
      name: '',
      price: '',
      quantity: '',
      category: '',
      description: ''
    });
    setShowAddForm(false);
    setEditingProduct(null);
  };

  const filteredProducts = products
    .filter(product => 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (categoryFilter === '' || product.category === categoryFilter)
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return a.price - b.price;
        case 'quantity':
          return a.quantity - b.quantity;
        case 'category':
          return a.category.localeCompare(b.category);
        default:
          return 0;
      }
    });

  const categories = [...new Set(products.map(p => p.category))];
  const lowStockProducts = products.filter(p => p.quantity < 10);

  if (loading) return <Layout><div className="loading">Loading inventory...</div></Layout>;

  return (
    <Layout>
      <div className="inventory-container">
        <div className="inventory-header">
          <h1>Inventory Management</h1>
          <button 
            className="add-product-btn"
            onClick={() => setShowAddForm(true)}
          >
            + Add Product
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        {/* Low Stock Alert */}
        {lowStockProducts.length > 0 && (
          <div className="alert alert-warning">
            <h3>⚠️ Low Stock Alert</h3>
            <p>{lowStockProducts.length} products are running low on stock (less than 10 items)</p>
            <div className="low-stock-items">
              {lowStockProducts.map(product => (
                <span key={product.id} className="low-stock-item">
                  {product.name} ({product.quantity} left)
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="inventory-controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>

          <div className="filter-controls">
            <select 
              value={categoryFilter} 
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="filter-select"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>

            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="name">Sort by Name</option>
              <option value="price">Sort by Price</option>
              <option value="quantity">Sort by Stock</option>
              <option value="category">Sort by Category</option>
            </select>
          </div>
        </div>

        {/* Add/Edit Product Form */}
        {showAddForm && (
          <div className="modal-overlay">
            <div className="modal">
              <div className="modal-header">
                <h2>{editingProduct ? 'Edit Product' : 'Add New Product'}</h2>
                <button className="close-btn" onClick={resetForm}>×</button>
              </div>
              
              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                  <label>Product Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Quantity</label>
                    <input
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Category</label>
                  <input
                    type="text"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={3}
                  />
                </div>

                <div className="form-actions">
                  <button type="button" onClick={resetForm} className="cancel-btn">
                    Cancel
                  </button>
                  <button type="submit" className="submit-btn">
                    {editingProduct ? 'Update Product' : 'Add Product'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Products Grid */}
        <div className="products-section">
          <div className="products-stats">
            <div className="stat-item">
              <span className="stat-value">{products.length}</span>
              <span className="stat-label">Total Products</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{categories.length}</span>
              <span className="stat-label">Categories</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">${products.reduce((sum, p) => sum + (p.price * p.quantity), 0).toFixed(2)}</span>
              <span className="stat-label">Total Value</span>
            </div>
          </div>

          <div className="products-grid">
            {filteredProducts.map(product => (
              <div key={product.id} className={`product-card ${product.quantity < 10 ? 'low-stock' : ''}`}>
                <div className="product-header">
                  <h3>{product.name}</h3>
                  <span className="category-tag">{product.category}</span>
                </div>
                
                <div className="product-details">
                  <div className="price-stock">
                    <div className="price">${product.price}</div>
                    <div className={`stock ${product.quantity < 10 ? 'low' : product.quantity < 20 ? 'medium' : 'high'}`}>
                      Stock: {product.quantity}
                    </div>
                  </div>
                  
                  {product.description && (
                    <p className="description">{product.description}</p>
                  )}
                </div>

                <div className="product-actions">
                  <button 
                    className="edit-btn"
                    onClick={() => handleEdit(product)}
                  >
                    Edit
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={() => handleDelete(product.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="empty-state">
              <h3>No products found</h3>
              <p>Try adjusting your search or filter criteria, or add some products to get started.</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
};

export default Inventory;
