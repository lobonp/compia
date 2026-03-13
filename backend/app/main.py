from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import app.models.order
from app.core.database import engine, Base
from app.routers.auth_router import router as auth_router
from app.routers.product_router import router as product_router
from app.routers.cart_router import router as cart_router
from app.routers.order_router import router as order_router

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def main():
    Base.metadata.create_all(bind=engine)
    
    app.include_router(auth_router)
    app.include_router(product_router)
    app.include_router(cart_router)
    app.include_router(order_router)

    @app.get("/")
    def root():
        return {"status": "ok"}

main()