from fastapi import FastAPI

import app.models
from app.core.database import engine, Base
from app.routers.auth_router import router as auth_router
from app.routers.product_router import router as product_router
from app.routers.cart_router import router as cart_router
from app.core.security import get_current_user

app = FastAPI()


def main():
    Base.metadata.create_all(bind=engine)
    
    app.include_router(auth_router)
    app.include_router(product_router)
    app.include_router(cart_router)

    @app.get("/")
    def root():
        return {"status": "ok"}
    

main()