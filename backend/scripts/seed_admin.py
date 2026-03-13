from app.core.database import SessionLocal
from app.models.user import User
from app.core.security import hash_password
from app.repositories.user_repository import UserRepository


def seed_admin() -> None:
    db = SessionLocal()
    try:
        admin = User(
            name="Admin",
            email="admin@email.com",
            password_hash=hash_password("admin"),
            role="admin"
        )

        existing = UserRepository.get_by_email(db, "admin@email.com")

        if not existing:
            db.add(admin)
            db.commit()
            print("Admin criado")
        else:
            print("Admin já existe")
    finally:
        db.close()


if __name__ == "__main__":
    seed_admin()
