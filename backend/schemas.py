from pydantic import BaseModel, Field
from datetime import date, datetime
from typing import Optional

class UserCreate(BaseModel):
    username: str
    password: str

class UserLogin(BaseModel):
    username: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

class SalesRecordCreate(BaseModel):
    date: date
    product_id: str
    product_name: str
    quantity: int
    price: float
    total_price: float

class SalesRecordResponse(BaseModel):
    id: int
    date: date
    product_id: str
    product_name: str
    quantity: int
    price: float
    total_price: float
    created_at: datetime

    class Config:
        from_attributes = True

class InventoryItemCreate(BaseModel):
    product_id: str
    product_name: str
    stock_level: int
    threshold: int = 10

class InventoryItemUpdate(BaseModel):
    product_name: Optional[str] = None
    stock_level: Optional[int] = None
    threshold: Optional[int] = None

class InventoryItemResponse(BaseModel):
    id: int
    product_id: str
    product_name: str
    stock_level: int
    threshold: int
    last_updated: datetime
    is_low_stock: bool = False

    class Config:
        from_attributes = True

class FeedbackCreate(BaseModel):
    date: date
    customer_name: str
    product_id: Optional[str] = None
    product_name: Optional[str] = None
    rating: int = Field(..., ge=1, le=5)
    comment: Optional[str] = None

class FeedbackResponse(BaseModel):
    id: int
    date: date
    customer_name: str
    product_id: Optional[str]
    product_name: Optional[str]
    rating: int
    comment: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

class SalesTrendResponse(BaseModel):
    date: str
    total_sales: float
    total_quantity: int

class FeedbackSummaryResponse(BaseModel):
    average_rating: float
    total_feedback: int
    rating_distribution: dict
