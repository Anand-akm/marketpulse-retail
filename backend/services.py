from sqlalchemy.orm import Session
from sqlalchemy import func
from datetime import datetime, date, timedelta
from typing import List, Dict, Optional
import pandas as pd
from io import StringIO
from models import SalesRecord, InventoryItem, Feedback
from schemas import SalesRecordCreate, FeedbackSummaryResponse

class AnalyticsService:
    @staticmethod
    def calculate_sales_trends(db: Session, start_date: Optional[date] = None, end_date: Optional[date] = None, user_id: Optional[int] = None):
        query = db.query(
            SalesRecord.date,
            func.sum(SalesRecord.total_price).label('total_sales'),
            func.sum(SalesRecord.quantity).label('total_quantity')
        )
        
        if user_id:
            query = query.filter(SalesRecord.user_id == user_id)
        
        if start_date:
            query = query.filter(SalesRecord.date >= start_date)
        
        if end_date:
            query = query.filter(SalesRecord.date <= end_date)
        
        results = query.group_by(SalesRecord.date).order_by(SalesRecord.date).all()
        
        return [
            {
                "date": str(result.date),
                "total_sales": float(result.total_sales),
                "total_quantity": int(result.total_quantity)
            }
            for result in results
        ]
    
    @staticmethod
    def get_low_stock_items(db: Session, user_id: Optional[int] = None):
        query = db.query(InventoryItem).filter(
            InventoryItem.stock_level <= InventoryItem.threshold
        )
        
        if user_id:
            query = query.filter(InventoryItem.user_id == user_id)
        
        return query.all()
    
    @staticmethod
    def get_dashboard_stats(db: Session, user_id: Optional[int] = None):
        """Get comprehensive dashboard statistics"""
        
        # Sales statistics
        sales_query = db.query(SalesRecord)
        if user_id:
            sales_query = sales_query.filter(SalesRecord.user_id == user_id)
        
        total_sales = sales_query.with_entities(func.sum(SalesRecord.total_price)).scalar() or 0
        total_orders = sales_query.count()
        
        # Recent sales (last 30 days)
        thirty_days_ago = datetime.now().date() - timedelta(days=30)
        recent_sales = sales_query.filter(SalesRecord.date >= thirty_days_ago).with_entities(
            func.sum(SalesRecord.total_price)
        ).scalar() or 0
        
        # Inventory statistics
        inventory_query = db.query(InventoryItem)
        if user_id:
            inventory_query = inventory_query.filter(InventoryItem.user_id == user_id)
        
        total_products = inventory_query.count()
        low_stock_count = inventory_query.filter(
            InventoryItem.stock_level <= InventoryItem.threshold
        ).count()
        
        # Feedback statistics
        feedback_query = db.query(Feedback)
        if user_id:
            feedback_query = feedback_query.filter(Feedback.user_id == user_id)
        
        avg_rating = feedback_query.with_entities(func.avg(Feedback.rating)).scalar() or 0
        total_feedback = feedback_query.count()
        
        return {
            "total_sales": float(total_sales),
            "total_orders": total_orders,
            "recent_sales": float(recent_sales),
            "total_products": total_products,
            "low_stock_count": low_stock_count,
            "average_rating": round(float(avg_rating), 2) if avg_rating else 0,
            "total_feedback": total_feedback
        }
    
    @staticmethod
    def get_feedback_summary(db: Session, user_id: Optional[int] = None) -> FeedbackSummaryResponse:
        query = db.query(Feedback)
        
        if user_id:
            query = query.filter(Feedback.user_id == user_id)
        
        feedbacks = query.all()
        
        if not feedbacks:
            return FeedbackSummaryResponse(
                average_rating=0.0,
                total_feedback=0,
                rating_distribution={}
            )
        
        total = len(feedbacks)
        avg_rating = sum(f.rating for f in feedbacks) / total
        
        rating_dist = {}
        for i in range(1, 6):
            count = sum(1 for f in feedbacks if f.rating == i)
            rating_dist[str(i)] = count
        
        return FeedbackSummaryResponse(
            average_rating=round(avg_rating, 2),
            total_feedback=total,
            rating_distribution=rating_dist
        )
    
    @staticmethod
    def parse_sales_csv(csv_content: str) -> List[SalesRecordCreate]:
        df = pd.read_csv(StringIO(csv_content))
        
        required_columns = ['date', 'product_id', 'product_name', 'quantity', 'price']
        for col in required_columns:
            if col not in df.columns:
                raise ValueError(f"Missing required column: {col}")
        
        df['date'] = pd.to_datetime(df['date']).dt.date
        df['total_price'] = df['quantity'] * df['price']
        
        sales_records = []
        for _, row in df.iterrows():
            sales_records.append(
                SalesRecordCreate(
                    date=row['date'],
                    product_id=str(row['product_id']),
                    product_name=str(row['product_name']),
                    quantity=int(row['quantity']),
                    price=float(row['price']),
                    total_price=float(row['total_price'])
                )
            )
        
        return sales_records
