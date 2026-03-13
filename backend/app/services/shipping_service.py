from typing import Any, Dict, List
from datetime import datetime
from app.core.config import settings


def build_melhor_envio_payload(data: Dict[str, Any]) -> Dict[str, Any]:
    from_postal_code = data.get("from_postal_code") or settings.MELHOR_ENVIO_ORIGIN_POSTAL_CODE

    payload: Dict[str, Any] = {
        "from": {"postal_code": from_postal_code},
        "to": {"postal_code": data["to_postal_code"]},
        "products": data["products"],
    }

    if data.get("services"):
        payload["services"] = data["services"]

    return payload


def quote_melhor_envio(data: Dict[str, Any]) -> Any:
    return build_mock_quote(data)


def build_mock_quote(data: Dict[str, Any]) -> List[Dict[str, Any]]:
    to_postal_code = str(data.get("to_postal_code", "")).strip()
    products = data.get("products", [])
    total_price = 0.0
    total_weight = 0.0

    for product in products:
        qty = int(product.get("quantity", 1))
        total_price += float(product.get("insurance_value", 0)) * qty
        total_weight += float(product.get("weight", 0)) * qty

    region_multiplier = get_region_multiplier(to_postal_code)
    base = 12.9 * region_multiplier
    weight_fee = max(total_weight - 0.5, 0) * 6.0
    insurance_fee = total_price * 0.01

    price_pac = round(base + weight_fee + insurance_fee, 2)
    price_sedex = round(price_pac * 1.6, 2)

    return [
        {
            "id": 1,
            "name": "PAC",
            "price": price_pac,
            "delivery_time": 7,
            "company": {"name": "Correios"},
            "custom_price": price_pac,
            "custom_delivery_time": 7,
            "mocked_at": datetime.utcnow().isoformat(),
        },
        {
            "id": 2,
            "name": "SEDEX",
            "price": price_sedex,
            "delivery_time": 3,
            "company": {"name": "Correios"},
            "custom_price": price_sedex,
            "custom_delivery_time": 3,
            "mocked_at": datetime.utcnow().isoformat(),
        },
    ]


def get_region_multiplier(postal_code: str) -> float:
    """
    Regra por região (mock):
    0-3: Sudeste (1.0)
    4: Sul (1.1)
    5: Centro-Oeste (1.15)
    6-7: Nordeste (1.2)
    8-9: Norte (1.3)
    """
    if not postal_code:
        return 1.0

    first = postal_code[0]
    if first in {"0", "1", "2", "3"}:
        return 1.0
    if first == "4":
        return 1.1
    if first == "5":
        return 1.15
    if first in {"6", "7"}:
        return 1.2
    if first in {"8", "9"}:
        return 1.3
    return 1.0
