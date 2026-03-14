import logging
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

import app.models.order
from app.core.database import engine, Base
from app.routers.auth_router import router as auth_router
from app.routers.product_router import router as product_router
from app.routers.cart_router import router as cart_router
from app.routers.order_router import router as order_router
from app.routers.shipping_router import router as shipping_router
from app.routers.payment_router import router as payment_router
from scripts.seed_admin import seed_admin
from scripts.seed_products import seed_products
from app.core.logger import setup_logger

logger = logging.getLogger(__name__)
setup_logger()

app = FastAPI()

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error on {request.url}: {exc}")

    return JSONResponse(
        status_code=500,
        content={"detail": "Internal server error"}
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    seed_admin()
    seed_products()

def main():
    Base.metadata.create_all(bind=engine)
    
    app.include_router(auth_router)
    app.include_router(product_router)
    app.include_router(cart_router)
    app.include_router(order_router)
    app.include_router(shipping_router)
    app.include_router(payment_router)
    

    @app.get("/")
    def root():
        return {"status": "ok"}

main()
