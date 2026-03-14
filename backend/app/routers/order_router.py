from fastapi import APIRouter, Depends, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.schemas.order import OrderCreate, OrderResponse
from app.services.order_service import OrderService

router = APIRouter(prefix="/orders", tags=["orders"])

@router.post("/checkout")
def checkout(
    data: OrderCreate,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    return OrderService.checkout(db, int(user["user_id"]), data, background_tasks)

@router.get("/my-orders", response_model=List[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):
    return OrderService.get_user_orders(db, int(user["user_id"]))

@router.get("/all", response_model=List[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    user: int = Depends(require_roles(["admin", "editor"]))
):
    return OrderService.get_all_orders(db)

@router.put("/{order_id}/status")
def update_status(
    order_id: int,
    status: str,
    db: Session = Depends(get_db),
    user: int = Depends(require_roles(["admin", "editor"]))
):
    return OrderService.update_order_status(db, order_id, status)
