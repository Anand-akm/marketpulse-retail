from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from database import get_db
from models import InventoryItem, User
from schemas import InventoryItemCreate, InventoryItemUpdate, InventoryItemResponse
from auth import get_current_user
from services import AnalyticsService

router = APIRouter()

@router.post("/", response_model=InventoryItemResponse, status_code=status.HTTP_201_CREATED)
def create_inventory_item(
    item: InventoryItemCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_item = db.query(InventoryItem).filter(
        InventoryItem.product_id == item.product_id,
        InventoryItem.user_id == current_user.id
    ).first()
    
    if db_item:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product ID already exists in inventory"
        )
    
    new_item = InventoryItem(**item.model_dump(), user_id=current_user.id)
    db.add(new_item)
    db.commit()
    db.refresh(new_item)
    
    response = InventoryItemResponse.model_validate(new_item)
    response.is_low_stock = new_item.stock_level < new_item.threshold
    return response

@router.get("/", response_model=List[InventoryItemResponse])
def get_inventory(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = db.query(InventoryItem).filter(
        InventoryItem.user_id == current_user.id
    ).all()
    
    response_items = []
    for item in items:
        item_response = InventoryItemResponse.model_validate(item)
        item_response.is_low_stock = item.stock_level < item.threshold
        response_items.append(item_response)
    
    return response_items

@router.get("/low-stock", response_model=List[InventoryItemResponse])
def get_low_stock_items(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items = AnalyticsService.get_low_stock_items(db, current_user.id)
    
    response_items = []
    for item in items:
        item_response = InventoryItemResponse.model_validate(item)
        item_response.is_low_stock = True
        response_items.append(item_response)
    
    return response_items

@router.get("/{item_id}", response_model=InventoryItemResponse)
def get_inventory_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.user_id == current_user.id
    ).first()
    
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found"
        )
    
    response = InventoryItemResponse.model_validate(item)
    response.is_low_stock = item.stock_level < item.threshold
    return response

@router.put("/{item_id}", response_model=InventoryItemResponse)
def update_inventory_item(
    item_id: int,
    item_update: InventoryItemUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.user_id == current_user.id
    ).first()
    
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found"
        )
    
    update_data = item_update.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(db_item, key, value)
    
    db.commit()
    db.refresh(db_item)
    
    response = InventoryItemResponse.model_validate(db_item)
    response.is_low_stock = db_item.stock_level < db_item.threshold
    return response

@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory_item(
    item_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    db_item = db.query(InventoryItem).filter(
        InventoryItem.id == item_id,
        InventoryItem.user_id == current_user.id
    ).first()
    
    if not db_item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Inventory item not found"
        )
    
    db.delete(db_item)
    db.commit()
    return None
