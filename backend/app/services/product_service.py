from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.product import Product
from app.schemas.product import ProductCreate
from app.repositories.product_repository import ProductRepository

class ProductService:

    @staticmethod
    def create_product(db: Session, data: ProductCreate):
        if data.type == "physical" and data.stock is None:
            raise Exception("Livro físico precisa de estoque")

        product = Product(**data.model_dump())
        return ProductRepository.create(db, product)
    
    @staticmethod
    def get_all_products(db: Session):
        return ProductRepository.get_all(db)

    @staticmethod
    def get_products_by_category(db: Session, category: str):
        return ProductRepository.get_by_category(db, category)

    @staticmethod
    def update_product(db: Session, product_id: int, data: ProductCreate):
        if data.type == "physical" and data.stock is None:
            raise Exception("Livro físico precisa de estoque")
            
        product = ProductRepository.update(db, product_id, data.model_dump())
        if not product:
            raise HTTPException(status_code=404, detail="Produto não encontrado")
        
        return product