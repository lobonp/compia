from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text
from app.core.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    description = Column(Text)
    price = Column(Float)
    type = Column(String)  # physical, ebook, kit
    stock = Column(Integer, nullable=True)
    # category_id = Column(Integer, ForeignKey("categories.id")) precisa adicionar ao bd