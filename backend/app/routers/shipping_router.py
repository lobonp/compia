from fastapi import APIRouter, HTTPException
from app.schemas.shipping import ShippingQuoteRequest, ShippingQuoteResponse
from app.services.shipping_service import quote_melhor_envio

router = APIRouter(prefix="/shipping", tags=["shipping"])


@router.post("/quote", response_model=ShippingQuoteResponse)
def quote_shipping(payload: ShippingQuoteRequest):
    try:
        data = quote_melhor_envio(payload.model_dump())
        return {"data": data}
    except Exception as exc:
        raise HTTPException(status_code=400, detail=str(exc))
