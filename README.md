# MarketPulse Retail Analytics

A modern retail analytics platform built with FastAPI and React for comprehensive business insights and management.

## Features

- **Sales Analytics**: Track and visualize sales trends with interactive charts
- **Inventory Management**: Monitor stock levels with automated alerts
- **Customer Feedback**: Collect and analyze customer reviews and ratings
- **User Authentication**: Secure JWT-based authentication system
- **CSV Data Import**: Bulk upload sales data via CSV files
- **Real-time Dashboard**: Interactive data visualization

## Project Structure

```
├── backend/           # FastAPI REST API
│   ├── routers/       # API endpoints
│   ├── models.py      # Database models
│   ├── schemas.py     # Pydantic schemas
│   ├── database.py    # Database configuration
│   ├── auth.py        # Authentication logic
│   ├── services.py    # Business logic
│   └── main.py        # FastAPI app
├── frontend/          # React application
│   ├── src/           # Source code
│   ├── public/        # Static assets
│   └── package.json   # Dependencies
├── sample_sales.csv   # Example data
└── README.md          # This file
```

## Tech Stack

**Backend:**
- FastAPI - Modern Python web framework
- SQLAlchemy - Database ORM
- PostgreSQL - Database
- JWT - Authentication
- Pandas - Data processing

**Frontend:**
- React - UI library
- Chart.js - Data visualization
- Axios - HTTP client
- React Router - Navigation
- Vite - Build tool

## Quick Start

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment:**
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

4. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

5. **Set up environment variables:**
   Create a `.env` file in the backend directory:
   ```env
   DATABASE_URL=postgresql://user:password@host:port/database
   SESSION_SECRET=your-secret-key
   ```

6. **Run the backend:**
   ```bash
   uvicorn main:app --reload
   ```

   The API will be available at `http://localhost:8000`

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

   The frontend will be available at `http://localhost:5173`
- Click "Register here" on the login page
- Create a username and password
- You'll be automatically logged in

### 2. Upload Sales Data
- Navigate to the Dashboard
- Use the CSV upload section
- Sample CSV format:
  ```csv
  date,product_id,product_name,quantity,price
  2024-01-15,P001,Laptop,2,999.99
  2024-01-15,P002,Mouse,5,25.50
  ```
- A sample file (`sample_sales.csv`) is included in the project

### 3. Manage Inventory
- Go to the Inventory page
- Click "Add New Item" to create inventory items
- Set stock levels and thresholds
- Edit or delete items as needed
- Monitor low stock alerts

### 4. Collect Feedback
- Visit the Feedback page
- Click "Add Feedback" to submit customer reviews
- View feedback summary and rating distribution
- Track average ratings and sentiment

## API Documentation

Once running, visit `http://localhost:8000/docs` to view the interactive API documentation (Swagger UI).

### Key Endpoints

#### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

#### Sales
- `POST /api/sales/upload` - Upload CSV file
- `GET /api/sales/trends` - Get sales trends
- `GET /api/sales/` - List all sales records

#### Inventory
- `GET /api/inventory/` - List all items
- `POST /api/inventory/` - Create new item
- `PUT /api/inventory/{id}` - Update item
- `DELETE /api/inventory/{id}` - Delete item
- `GET /api/inventory/low-stock` - Get low stock alerts

#### Feedback
- `GET /api/feedback/` - List all feedback
- `POST /api/feedback/` - Submit feedback
- `GET /api/feedback/summary` - Get analytics summary

## Project Structure

```
.
├── backend/
│   ├── routers/          # API endpoints
│   │   ├── auth.py       # Authentication routes
│   │   ├── sales.py      # Sales routes
│   │   ├── inventory.py  # Inventory routes
│   │   └── feedback.py   # Feedback routes
│   ├── models.py         # Database models
│   ├── schemas.py        # Pydantic schemas
│   ├── database.py       # DB configuration
│   ├── auth.py           # JWT authentication
│   ├── services.py       # Business logic
│   └── main.py           # FastAPI app
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── api.js        # API client
│   │   └── App.jsx       # Main app
│   └── vite.config.js    # Vite configuration
└── main.py               # Application entry point
```

## Environment Variables

The following environment variables are automatically configured:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - JWT secret key

## Development Notes

- Backend runs on port 8000
- Frontend runs on port 5000
- Vite proxy forwards `/api` requests to backend
- Database tables are auto-created on startup
- CORS is enabled for development

## Sample Data

Use the included `sample_sales.csv` file to quickly populate the dashboard with test data.

## Security

- Passwords are hashed using bcrypt
- JWT tokens for stateless authentication
- 30-minute token expiration
- Input validation on all endpoints
- SQL injection protection via SQLAlchemy ORM

## Future Enhancements

- Advanced filtering and date range selection
- Export reports to PDF/Excel
- Real-time dashboard updates
- Product performance analytics
- Multi-user support with roles
- Email notifications for low stock
- Sentiment analysis for feedback

---

Built with love for small retailers
