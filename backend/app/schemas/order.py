from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class OrderItemResponse(BaseModel):
    product_id: int
    product_name: str
    quantity: int
    price: float
    product_type: str
    product_image: Optional[str] = None

    class Config:
        from_attributes = True

class OrderCreate(BaseModel):
    payment_method: str
    delivery_method: str
    shipping_cost: float = 0

class OrderResponse(BaseModel):
    id: int
    user_id: int
    user_name: str
    user_email: str
    total_price: float
    payment_method: str
    delivery_method: str
    status: str
    created_at: datetime
    items: List[OrderItemResponse]

    class Config:
        from_attributes = True
