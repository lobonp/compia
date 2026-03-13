from pydantic import BaseModel
from typing import Optional

class ProductCreate(BaseModel):
    name: str
    author: Optional[str] = None
    description: str
    price: float
    type: str
    category: str
    stock: Optional[int] = None
    image: Optional[str] = None
    pages: Optional[int] = None
    isbn: Optional[str] = None

class ProductResponse(BaseModel):
    id: int
    name: str
    author: Optional[str] = None
    description: str
    price: float
    type: str
    category: str
    stock: Optional[int] = None
    image: Optional[str] = None
    pages: Optional[int] = None
    isbn: Optional[str] = None

    class Config:
        from_attributes = True