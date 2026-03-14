from app.core.database import SessionLocal
from app.models.product import Product


def seed_products() -> None:
    db = SessionLocal()
    try:
        existing = db.query(Product).count()
        if existing > 0:
            print("Produtos ja existem, seed ignorado")
            return

        products = [
            Product(
                name="Fundamentos de IA",
                author="A. Turing",
                description="Introducao pratica a inteligencia artificial.",
                price=59.9,
                type="physical",
                category="ia",
                stock=25,
                image="https://images.unsplash.com/photo-1512820790803-83ca734da794",
                pages=240,
                isbn="9780000000001",
            ),
            Product(
                name="Machine Learning Essencial",
                author="G. Hinton",
                description="Conceitos basicos e exemplos de ML.",
                price=74.5,
                type="physical",
                category="ml",
                stock=18,
                image="https://images.unsplash.com/photo-1524995997946-a1c2e315a42f",
                pages=320,
                isbn="9780000000002",
            ),
            Product(
                name="Deep Learning Moderno",
                author="Y. LeCun",
                description="Redes neurais profundas explicadas.",
                price=89.9,
                type="physical",
                category="dl",
                stock=12,
                image="https://images.unsplash.com/photo-1523475472560-d2df97ec485c",
                pages=410,
                isbn="9780000000003",
            ),
            Product(
                name="Ciberseguranca Basica",
                author="E. Snowden",
                description="Boas praticas de seguranca digital.",
                price=52.0,
                type="physical",
                category="ciberseguranca",
                stock=30,
                image="https://images.unsplash.com/photo-1498050108023-c5249f4df085",
                pages=210,
                isbn="9780000000004",
            ),
            Product(
                name="Blockchain Sem Misterio",
                author="S. Nakamoto",
                description="Conceitos e casos de uso de blockchain.",
                price=64.0,
                type="physical",
                category="blockchain",
                stock=20,
                image="https://images.unsplash.com/photo-1516979187457-637abb4f9353",
                pages=260,
                isbn="9780000000005",
            ),
            Product(
                name="IA para Iniciantes (eBook)",
                author="A. Lovelace",
                description="Guia rapido em formato digital.",
                price=24.9,
                type="ebook",
                category="ia",
                stock=None,
                image="https://images.unsplash.com/photo-1519681393784-d120267933ba",
                pages=120,
                isbn="9780000000006",
            ),
        ]

        db.add_all(products)
        db.commit()
        print("Produtos seed criados")
    finally:
        db.close()


if __name__ == "__main__":
    seed_products()
