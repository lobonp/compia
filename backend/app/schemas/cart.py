from pydantic import BaseModel
from typing import List

from app.schemas.cart_item import CartItemResponse


class CartResponse(BaseModel):
    items: List[CartItemResponse]
    total: float