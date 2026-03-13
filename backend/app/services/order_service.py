from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.order import OrderCreate
from app.utils.email_sender import send_email

class OrderService:

    @staticmethod
    def checkout(db: Session, user_id: int, data: OrderCreate):
        cart = db.query(Cart).filter(Cart.user_id == user_id).first()
        if not cart:
            raise HTTPException(status_code=400, detail="Carrinho vazio")
            
        items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
        if not items:
            raise HTTPException(status_code=400, detail="Carrinho vazio")

        total_price = 0
        needs_shipping = False

        for item in items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if not product:
                raise HTTPException(status_code=404, detail="Produto não encontrado")
            
            if product.type in ["physical", "kit"]:
                needs_shipping = True

            if product.type == "physical":
                if product.stock is None or product.stock < item.quantity:
                    raise HTTPException(
                        status_code=400,
                        detail=f"Estoque insuficiente para o produto '{product.name}'."
                    )
            total_price += product.price * item.quantity

        # Se for só e-book, o status já é "Entregue". Se tiver livro físico/kit, "Confirmado".
        initial_status = "confirmed" if needs_shipping else "delivered"

        order = Order(
            user_id=user_id,
            total_price=total_price,
            payment_method=data.payment_method,
            delivery_method=data.delivery_method,
            status=initial_status
        )
        db.add(order)
        db.commit()
        db.refresh(order)

        for item in items:
            product = db.query(Product).filter(Product.id == item.product_id).first()
            if product.type == "physical":
                product.stock -= item.quantity
            
            order_item = OrderItem(
                order_id=order.id,
                product_id=product.id,
                quantity=item.quantity,
                price=product.price
            )
            db.add(order_item)
            db.delete(item)

        db.commit()

        #send_email(
        #    to=user.email,
        #    subject="Order created",
        #    body="Your order was successfully created."
        #) usa isso aqui pra mandar email, mas tem que pegar o email do sujeito

        return order

    @staticmethod
    def get_user_orders(db: Session, user_id: int):
        orders = db.query(Order).filter(Order.user_id == user_id).order_by(Order.created_at.desc()).all()
        result = []
        for o in orders:
            user = db.query(User).filter(User.id == o.user_id).first()
            items = db.query(OrderItem).filter(OrderItem.order_id == o.id).all()
            order_items_resp = []
            for i in items:
                product = db.query(Product).filter(Product.id == i.product_id).first()
                order_items_resp.append({
                    "product_id": i.product_id,
                    "product_name": product.name if product else "Produto Removido",
                    "quantity": i.quantity,
                    "price": i.price,
                    "product_type": product.type if product else "physical",
                    "product_image": product.image if product else "https://via.placeholder.com/150"
                })
            
            result.append({
                "id": o.id,
                "user_id": o.user_id,
                "user_name": user.name if user else "Desconhecido",
                "user_email": user.email if user else "desconhecido@email.com",
                "total_price": o.total_price,
                "payment_method": o.payment_method,
                "delivery_method": o.delivery_method,
                "status": o.status,
                "created_at": o.created_at,
                "items": order_items_resp
            })
        return result
        
    @staticmethod
    def get_all_orders(db: Session):
        orders = db.query(Order).order_by(Order.created_at.desc()).all()
        result = []
        for o in orders:
            user = db.query(User).filter(User.id == o.user_id).first()
            items = db.query(OrderItem).filter(OrderItem.order_id == o.id).all()
            order_items_resp = []
            for i in items:
                product = db.query(Product).filter(Product.id == i.product_id).first()
                order_items_resp.append({
                    "product_id": i.product_id,
                    "product_name": product.name if product else "Produto Removido",
                    "quantity": i.quantity,
                    "price": i.price,
                    "product_type": product.type if product else "physical",
                    "product_image": product.image if product else "https://via.placeholder.com/150"
                })
            
            result.append({
                "id": o.id,
                "user_id": o.user_id,
                "user_name": user.name if user else "Desconhecido",
                "user_email": user.email if user else "desconhecido@email.com",
                "total_price": o.total_price,
                "payment_method": o.payment_method,
                "delivery_method": o.delivery_method,
                "status": o.status,
                "created_at": o.created_at,
                "items": order_items_resp
            })
        return result

    @staticmethod
    def update_order_status(db: Session, order_id: int, status: str):
        order = db.query(Order).filter(Order.id == order_id).first()
        if not order:
            raise HTTPException(status_code=404, detail="Pedido não encontrado")
        order.status = status
        db.commit()
        db.refresh(order)
        return order