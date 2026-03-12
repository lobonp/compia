from pydantic import BaseModel

class ProductCreate(BaseModel):
    name: str
    description: str
    price: float
    type: str
    category: str
    stock: int | None

class ProductResponse(BaseModel):
    id: int
    name: str
    category: str
    price: float

    class Config:
        from_attributes = True