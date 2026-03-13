import logging
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from fastapi.security import OAuth2PasswordRequestForm

from app.schemas.user import UserCreate, UserLogin
from app.services.auth_service import AuthService
from app.core.database import get_db
from app.core.security import require_admin

router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger("app")

@router.post("/register")
def register(data: UserCreate, db: Session = Depends(get_db)):
    logger.info(f"User Created -> {data.email}")
    return AuthService.register(
        db,
        data.name,
        data.email,
        data.password
    )


@router.post("/register_user_with_role")
def register_user_with_role(
    data: UserCreate,
    user: int = Depends(require_admin()),
    db: Session = Depends(get_db)
):
    logger.info(f"User Created -> {data.email}")
    return AuthService.create_user_with_role(
        db,
        data.name,
        data.email,
        data.password,
        data.role
    )


@router.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    logger.info(f"User Logged in -> {form_data.username}")
    token = AuthService.login(
        db,
        form_data.username,  # isso no service tá como email
        form_data.password
    )

    return {
        "access_token": token,
        "token_type": "bearer"
    }