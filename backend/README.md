# MarketPulse Backend

FastAPI-based REST API for the MarketPulse retail analytics platform.

## Features

- **Authentication**: JWT-based user authentication
- **Sales Management**: Track and analyze sales data
- **Inventory Management**: Monitor stock levels and alerts
- **Feedback System**: Customer feedback and ratings
- **Analytics**: Sales trends and business insights

## Setup

1. **Create virtual environment:**
   ```bash
   python -m venv venv
   ```

2. **Activate virtual environment:**
   ```bash
   # Windows
   venv\Scripts\activate
   
   # Linux/Mac
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Environment Configuration:**
   
   Create a `.env` file with your database configuration:
   ```env
   DATABASE_URL=postgresql://user:password@host:port/database
   SESSION_SECRET=your-jwt-secret-key
   ENVIRONMENT=development
   ```

5. **Run the application:**
   ```bash
   python main.py
   ```

   Or use uvicorn directly:
   ```bash
   uvicorn main:app --reload
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Sales
- `GET /api/sales/` - Get sales records
- `POST /api/sales/upload` - Upload CSV sales data
- `GET /api/sales/trends` - Get sales trends

### Inventory
- `GET /api/inventory/` - Get inventory items
- `POST /api/inventory/` - Create inventory item
- `PUT /api/inventory/{id}` - Update inventory item
- `DELETE /api/inventory/{id}` - Delete inventory item

### Feedback
- `GET /api/feedback/` - Get customer feedback
- `POST /api/feedback/` - Create feedback
- `GET /api/feedback/summary` - Get feedback analytics

## API Documentation

When running, access interactive API documentation at:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## Database

The application uses PostgreSQL with SQLAlchemy ORM. Database tables are created automatically on startup.

### Models
- `User` - User authentication and profiles
- `SalesRecord` - Sales transaction data
- `InventoryItem` - Product inventory tracking
- `Feedback` - Customer feedback and ratings

## Development

### Project Structure
```
backend/
├── routers/          # API route handlers
│   ├── auth.py       # Authentication routes
│   ├── sales.py      # Sales management routes
│   ├── inventory.py  # Inventory management routes
│   └── feedback.py   # Feedback routes
├── models.py         # Database models
├── schemas.py        # Pydantic request/response schemas
├── database.py       # Database configuration
├── auth.py          # Authentication utilities
├── services.py      # Business logic services
├── main.py          # FastAPI application
└── requirements.txt # Python dependencies
```

### Running Tests
```bash
pytest
```

### Code Style
```bash
# Format code
black .

# Lint code
flake8
```

## Deployment

1. **Set environment variables** in your deployment platform
2. **Install dependencies**: `pip install -r requirements.txt`
3. **Run with gunicorn** (production):
   ```bash
   gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
   ```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `SESSION_SECRET` | JWT secret key | Yes |
| `ENVIRONMENT` | Environment (development/production) | No |