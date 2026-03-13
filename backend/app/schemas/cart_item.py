from pydantic import BaseModel

class CartItemCreate(BaseModel):
    product_id: int
    quantity: int


class CartItemResponse(BaseModel):
    product_id: int
    product_name: str
    price: float
    quantity: int

    class Config:
        from_attributes = True