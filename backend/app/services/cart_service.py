from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product

class CartService:

    @staticmethod
    def get_or_create_cart(db: Session, user_id: int):

        cart = db.query(Cart).filter(Cart.user_id == user_id).first()

        if not cart:
            cart = Cart(user_id=user_id)
            db.add(cart)
            db.commit()
            db.refresh(cart)

        return cart
    

    @staticmethod
    def add_item(db: Session, user_id: int, product_id: int, quantity: int):

        product = db.query(Product).filter(Product.id == product_id).first()

        if not product:
            raise HTTPException(status_code=404, detail="Produto não encontrado")

        cart = CartService.get_or_create_cart(db, user_id)

        cart_item = (
            db.query(CartItem)
            .filter(
                CartItem.cart_id == cart.id,
                CartItem.product_id == product_id
            )
            .first()
        )

        if cart_item:
            cart_item.quantity += quantity
        else:
            cart_item = CartItem(
                cart_id=cart.id,
                product_id=product_id,
                quantity=quantity
            )
            db.add(cart_item)

        db.commit()
        db.refresh(cart_item)

        return cart_item
    

    @staticmethod
    def get_cart(db: Session, user_id: int):

        cart = CartService.get_or_create_cart(db, user_id)

        items = (
            db.query(CartItem)
            .filter(CartItem.cart_id == cart.id)
            .all()
        )

        total = 0
        result_items = []

        for item in items:

            product = db.query(Product).filter(Product.id == item.product_id).first()

            subtotal = product.price * item.quantity
            total += subtotal

            result_items.append({
                "product_id": product.id,
                "product_name": product.name,
                "price": product.price,
                "quantity": item.quantity
            })

        return {
            "items": result_items,
            "total": total
        }
    
    
    @staticmethod
    def remove_item(db: Session, item_id: int):

        item = db.query(CartItem).filter(CartItem.id == item_id).first()

        if not item:
            raise HTTPException(status_code=404, detail="Item não encontrado")

        db.delete(item)
        db.commit()

        return {"message": "Item removido"}