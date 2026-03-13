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

        current_qty = cart_item.quantity if cart_item else 0

        if product.type == "physical":
            if product.stock is None or current_qty + quantity > product.stock:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Apenas {product.stock or 0} unidades disponíveis em estoque."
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
            if product:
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
    def remove_item(db: Session, user_id: int, product_id: int):
        cart = CartService.get_or_create_cart(db, user_id)
        item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.product_id == product_id).first()

        if not item:
            raise HTTPException(status_code=404, detail="Item não encontrado no carrinho")

        db.delete(item)
        db.commit()
        return {"detail": "Item removido com sucesso"}

    @staticmethod
    def update_item_quantity(db: Session, user_id: int, product_id: int, quantity: int):
        cart = CartService.get_or_create_cart(db, user_id)
        item = db.query(CartItem).filter(CartItem.cart_id == cart.id, CartItem.product_id == product_id).first()

        if not item:
            raise HTTPException(status_code=404, detail="Item não encontrado no carrinho")

        if quantity <= 0:
            db.delete(item)
        else:
            product = db.query(Product).filter(Product.id == product_id).first()
            if product and product.type == "physical":
                if product.stock is None or quantity > product.stock:
                    raise HTTPException(
                        status_code=400, 
                        detail=f"Apenas {product.stock or 0} unidades disponíveis em estoque."
                    )
            item.quantity = quantity

        db.commit()
        return {"detail": "Quantidade atualizada"}

    @staticmethod
    def checkout(db: Session, user_id: int):
        cart = CartService.get_or_create_cart(db, user_id)
        items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()

        if not items:
            raise HTTPException(status_code=400, detail="Carrinho vazio")

        for item in items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if not product:
                raise HTTPException(status_code=404, detail="Produto não encontrado")
            if product.type == "physical":
                if product.stock is None or product.stock < item.quantity:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Estoque insuficiente para o produto '{product.name}'."
                    )

        for item in items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product.type == "physical":
                product.stock -= item.quantity
            db.delete(item)

        db.commit()
        return {"detail": "Compra finalizada e estoque atualizado com sucesso"}