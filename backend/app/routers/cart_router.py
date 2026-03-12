from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.schemas.cart_item import CartItemCreate
from app.services.cart_service import CartService
from app.core.security import get_current_user

router = APIRouter(prefix="/cart", tags=["cart"])


@router.post("/items")
def add_item(
    data: CartItemCreate,
    user = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return CartService.add_item(
        db,
        int(user["user_id"]),
        data.product_id,
        data.quantity
    )


@router.get("")
def get_cart(
    user = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    return CartService.get_cart(
        db,
        int(user["user_id"])
    )


@router.delete("/items/{item_id}")
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    user = Depends(get_current_user)
):

    return CartService.remove_item(db, item_id)