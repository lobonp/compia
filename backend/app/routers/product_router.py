from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import logging

from app.schemas.product import ProductCreate, ProductResponse
from app.services.product_service import ProductService
from app.core.database import get_db
from app.core.security import require_roles

router = APIRouter(prefix="/products")
logger = logging.getLogger("app")


@router.post("/")
def create_product(
    product: ProductCreate,
    user: int = Depends(require_roles(["admin", "editor"])),
    db: Session = Depends(get_db)
):
    logger.info(f"Product Created -> {product.name}")
    return ProductService.create_product(db, product)

@router.get("/", response_model=List[ProductResponse])
def get_products(db: Session = Depends(get_db)):
    return ProductService.get_all_products(db)

@router.get("/category/{category}", response_model=List[ProductResponse])
def get_products_by_category(category: str, db: Session = Depends(get_db)):
    return ProductService.get_products_by_category(db, category)

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int,
    product: ProductCreate,
    user: int = Depends(require_roles(["admin", "editor"])),
    db: Session = Depends(get_db)
):
    return ProductService.update_product(db, product_id, product)