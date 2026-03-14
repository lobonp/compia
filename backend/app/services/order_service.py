import logging
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.product import Product
from app.models.order import Order, OrderItem
from app.models.user import User
from app.schemas.order import OrderCreate
from fastapi import BackgroundTasks
from app.utils.email_sender import send_email

logger = logging.getLogger("app")

class OrderService:

    @staticmethod
    def checkout(db: Session, user_id: int, data: OrderCreate, background_tasks: BackgroundTasks | None = None):
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(status_code=404, detail="Usuário não encontrado")

        cart = db.query(Cart).filter(Cart.user_id == user_id).first()
        if not cart:
            raise HTTPException(status_code=400, detail="Carrinho vazio")
            
        items = db.query(CartItem).filter(CartItem.cart_id == cart.id).all()
        if not items:
            raise HTTPException(status_code=400, detail="Carrinho vazio")

        total_price = 0
        needs_shipping = False
        purchased_items = [] # Lista para guardar os dados para o e-mail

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
            purchased_items.append({
                "name": product.name,
                "quantity": item.quantity,
                "price": product.price
            })

        shipping_cost = data.shipping_cost or 0
        if needs_shipping and data.delivery_method == "shipping":
            total_price += max(shipping_cost, 0)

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

        # Montagem do E-mail Formatado
        try:
            # 1. Título do E-mail
            extra_items = len(purchased_items) - 1
            if len(purchased_items) > 0:
                main_product = purchased_items[0]["name"]
                if extra_items > 0:
                    item_word = "item" if extra_items == 1 else "itens"
                    email_subject = f"COMPIA - Pedido confirmado: {main_product} (+ {extra_items} {item_word})"
                else:
                    email_subject = f"COMPIA - Pedido confirmado: {main_product}"
            else:
                email_subject = f"COMPIA - Pedido confirmado"

            # 2. Status Traduzido
            status_pt = "Entregue" if order.status == "delivered" else "Confirmado"
            
            # 3. Lista de Produtos
            items_list_str = "\n".join([
                f"- {i['quantity']}x {i['name']} (R$ {i['price'] * i['quantity']:.2f})" 
                for i in purchased_items
            ])
            
            # 4. Corpo do E-mail
            email_body = (
                f"Olá, {user.name}!\n\n"
                f"Seu pedido foi processado com sucesso.\n\n"
                f"Resumo da Compra:\n"
                f"{items_list_str}\n\n"
                f"Valor total: R$ {order.total_price:.2f}\n"
                f"Status: {status_pt}\n\n"
                f"Obrigado por comprar conosco!"
            )

            if background_tasks is not None:
                background_tasks.add_task(
                    send_email,
                    to=user.email,
                    subject=email_subject,
                    body=email_body
                )
                logger.info(f"Email queued for order #{order.id} to {user.email}")
            else:
                send_email(
                    to=user.email,
                    subject=email_subject,
                    body=email_body
                )
                logger.info(f"Email sent successfully for order #{order.id} to {user.email}")
        except Exception as e:
            logger.error(f"Failed to send email for order #{order.id} to {user.email}: {e}")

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
