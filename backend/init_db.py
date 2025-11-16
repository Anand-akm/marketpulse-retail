"""
Database initialization and seeding functions
"""
import os
from sqlalchemy import text
from database import engine, Base, SessionLocal
from models import User, Product, Sale
from auth import get_password_hash
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def init_database():
    """Initialize database tables"""
    logger.info("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully!")

def seed_default_data():
    """Create default admin user and sample data"""
    db = SessionLocal()
    try:
        # Create admin user if not exists
        existing_user = db.query(User).filter(User.username == 'admin').first()
        if not existing_user:
            admin_user = User(
                username='admin',
                password_hash=get_password_hash('admin123'),
                role='admin'
            )
            db.add(admin_user)
            logger.info("Default admin user created: admin/admin123")
        
        # Create sample products if none exist
        existing_products = db.query(Product).count()
        if existing_products == 0:
            sample_products = [
                Product(
                    name="Smartphone X1",
                    price=599.99,
                    quantity=50,
                    category="Electronics",
                    description="Latest smartphone with advanced features"
                ),
                Product(
                    name="Laptop Pro",
                    price=1299.99,
                    quantity=25,
                    category="Electronics",
                    description="High-performance laptop for professionals"
                ),
                Product(
                    name="Wireless Headphones",
                    price=199.99,
                    quantity=75,
                    category="Electronics",
                    description="Premium wireless headphones with noise cancellation"
                ),
                Product(
                    name="Coffee Maker",
                    price=89.99,
                    quantity=30,
                    category="Appliances",
                    description="Automatic drip coffee maker"
                ),
                Product(
                    name="Running Shoes",
                    price=129.99,
                    quantity=40,
                    category="Sports",
                    description="Comfortable running shoes for athletes"
                )
            ]
            
            for product in sample_products:
                db.add(product)
            
            logger.info(f"Created {len(sample_products)} sample products")
        
        db.commit()
        logger.info("Database seeding completed successfully!")
        
    except Exception as e:
        logger.error(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    init_database()
    seed_default_data()