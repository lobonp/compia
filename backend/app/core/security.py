from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from passlib.context import CryptContext
from jose import jwt

from app.core.config import settings


pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


def hash_password(password: str):
    return pwd_context.hash(password)


def verify_password(password: str, hashed_password: str):
    return pwd_context.verify(password, hashed_password)


def create_access_token(data: dict):

    to_encode = data.copy()

    expire = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({"exp": expire})

    return jwt.encode(
        to_encode,
        settings.SECRET_KEY,
        algorithm=settings.HASHING_ALGORITHM
    )


def get_current_user(token: str = Depends(oauth2_scheme)):

    payload = jwt.decode(
        token,
        settings.SECRET_KEY,
        algorithms=[settings.HASHING_ALGORITHM]
    )

    user_id = payload.get("sub")
    role = payload.get("role")

    return {
        "user_id": user_id,
        "role": role
    }


def require_role(required_role: str):

    def role_checker(user = Depends(get_current_user)):

        if user["role"] != required_role:
            raise HTTPException(
                status_code=403,
                detail="Acesso não permitido"
            )

        return user

    return role_checker


def require_roles(roles: list[str]):

    def role_checker(user = Depends(get_current_user)):

        if user["role"] not in roles:
            raise HTTPException(
                status_code=403,
                detail="Acesso não permitido"
            )

        return user

    return role_checker


def require_admin():

    def role_checker(user = Depends(get_current_user)):

        if user["role"] != "admin":
            raise HTTPException(
                status_code=403,
                detail="Acesso não permitido"
            )

        return user

    return role_checker