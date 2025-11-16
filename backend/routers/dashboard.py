from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user
from models import User
from services import AnalyticsService

router = APIRouter()

@router.get("/stats")
def get_dashboard_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get comprehensive dashboard statistics"""
    return AnalyticsService.get_dashboard_stats(db, current_user.id)

@router.get("/recent-activity")
def get_recent_activity(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get recent activity summary"""
    from ..models import SalesRecord, InventoryItem, Feedback
    from datetime import datetime, timedelta
    
    seven_days_ago = datetime.now().date() - timedelta(days=7)
    
    # Recent sales
    recent_sales = db.query(SalesRecord).filter(
        SalesRecord.user_id == current_user.id,
        SalesRecord.date >= seven_days_ago
    ).order_by(SalesRecord.created_at.desc()).limit(5).all()
    
    # Recently updated inventory
    recent_inventory = db.query(InventoryItem).filter(
        InventoryItem.user_id == current_user.id
    ).order_by(InventoryItem.last_updated.desc()).limit(5).all()
    
    # Recent feedback
    recent_feedback = db.query(Feedback).filter(
        Feedback.user_id == current_user.id
    ).order_by(Feedback.created_at.desc()).limit(5).all()
    
    return {
        "recent_sales": [
            {
                "id": sale.id,
                "product_name": sale.product_name,
                "total_price": float(sale.total_price),
                "date": str(sale.date)
            } for sale in recent_sales
        ],
        "recent_inventory": [
            {
                "id": item.id,
                "product_name": item.product_name,
                "stock_level": item.stock_level,
                "is_low_stock": item.stock_level <= item.threshold
            } for item in recent_inventory
        ],
        "recent_feedback": [
            {
                "id": fb.id,
                "customer_name": fb.customer_name,
                "rating": fb.rating,
                "date": str(fb.date)
            } for fb in recent_feedback
        ]
    }