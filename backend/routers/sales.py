from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from database import get_db
from models import SalesRecord, User
from schemas import SalesRecordResponse, SalesTrendResponse
from auth import get_current_user
from services import AnalyticsService

router = APIRouter()

@router.post("/upload", status_code=status.HTTP_201_CREATED)
async def upload_sales_csv(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.filename.endswith('.csv'):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only CSV files are allowed"
        )
    
    try:
        content = await file.read()
        csv_content = content.decode('utf-8')
        
        sales_records = AnalyticsService.parse_sales_csv(csv_content)
        
        for record in sales_records:
            db_record = SalesRecord(
                **record.model_dump(),
                user_id=current_user.id
            )
            db.add(db_record)
        
        db.commit()
        
        return {
            "message": f"Successfully uploaded {len(sales_records)} sales records",
            "count": len(sales_records)
        }
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing CSV: {str(e)}"
        )

@router.get("/trends", response_model=List[SalesTrendResponse])
def get_sales_trends(
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    trends = AnalyticsService.calculate_sales_trends(
        db, start_date, end_date, current_user.id
    )
    return trends

@router.get("/", response_model=List[SalesRecordResponse])
def get_sales(
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sales = db.query(SalesRecord).filter(
        SalesRecord.user_id == current_user.id
    ).order_by(SalesRecord.date.desc()).offset(skip).limit(limit).all()
    return sales
