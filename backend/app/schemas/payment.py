from pydantic import BaseModel
from typing import Optional


class PaymentCreate(BaseModel):
    method: str  # pix | card
    amount: float
    card_number: Optional[str] = None
    card_name: Optional[str] = None
    card_expiry: Optional[str] = None
    card_cvv: Optional[str] = None


class PaymentResponse(BaseModel):
    payment_id: str
    status: str
    method: str
    amount: float
    pix_qr_code: Optional[str] = None
