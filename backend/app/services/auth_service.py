from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.core.security import hash_password, verify_password, create_access_token
from fastapi import HTTPException, status


class AuthService:

    @staticmethod
    def register(db: Session, name: str, email: str, password: str):

        existing = UserRepository.get_by_email(db, email)

        if existing:
            raise HTTPException(
                status_code=400,
                detail="Email já cadastrado"
        )

        user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role="customer"
        )

        return UserRepository.create(db, user)


    @staticmethod
    def login(db: Session, email: str, password: str):

        user = UserRepository.get_by_email(db, email)

        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou senha inválidos"
            )

        if not verify_password(password, user.password_hash):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Email ou senha inválidos"
            )

        token = create_access_token(
            {
                "sub": str(user.id),
                "role": user.role
            }
        )

        return token
    

    @staticmethod
    def create_user_with_role(db: Session, name: str, email: str, password: str, role: str):

        existing = UserRepository.get_by_email(db, email)

        if existing:
            raise Exception("Email já cadastrado")

        user = User(
            name=name,
            email=email,
            password_hash=hash_password(password),
            role=role
        )

        return UserRepository.create(db, user)