import uuid
from typing import Dict
from fastapi import HTTPException

from app.schemas.payment import PaymentCreate


class PaymentService:
    @staticmethod
    def create_payment(data: PaymentCreate) -> Dict:
        method = data.method.lower()
        if method not in {"pix", "card"}:
            raise HTTPException(status_code=400, detail="Metodo de pagamento invalido")

        if data.amount <= 0:
            raise HTTPException(status_code=400, detail="Valor invalido")

        if method == "card":
            if not all([data.card_number, data.card_name, data.card_expiry, data.card_cvv]):
                raise HTTPException(status_code=400, detail="Dados do cartao incompletos")
            return {
                "payment_id": str(uuid.uuid4()),
                "status": "authorized",
                "method": method,
                "amount": data.amount,
            }

        pix_code = f"PIX-{uuid.uuid4()}"
        return {
            "payment_id": str(uuid.uuid4()),
            "status": "pending",
            "method": method,
            "amount": data.amount,
            "pix_qr_code": pix_code,
        }
