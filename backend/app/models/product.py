from sqlalchemy import Column, Integer, String, Float, Text
from app.core.database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    author = Column(String, nullable=True)
    description = Column(Text)
    price = Column(Float)
    type = Column(String)  # physical, ebook, kit
    stock = Column(Integer, nullable=True)
    category = Column(String)
    image = Column(String, nullable=True)
    pages = Column(Integer, nullable=True)
    isbn = Column(String, nullable=True)