from fastapi import APIRouter

from app.schemas.payment import PaymentCreate, PaymentResponse
from app.services.payment_service import PaymentService

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post("/create", response_model=PaymentResponse)
def create_payment(payload: PaymentCreate):
    return PaymentService.create_payment(payload)
