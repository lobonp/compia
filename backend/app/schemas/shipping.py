from pydantic import BaseModel, Field
from typing import List, Optional


class ShippingProduct(BaseModel):
    id: Optional[str] = None
    width: float = Field(..., gt=0)
    height: float = Field(..., gt=0)
    length: float = Field(..., gt=0)
    weight: float = Field(..., gt=0)
    insurance_value: float = Field(0, ge=0)
    quantity: int = Field(1, ge=1)


class ShippingQuoteRequest(BaseModel):
    to_postal_code: str
    products: List[ShippingProduct]
    from_postal_code: Optional[str] = None
    services: Optional[List[int]] = None


class ShippingQuoteResponse(BaseModel):
    data: list
