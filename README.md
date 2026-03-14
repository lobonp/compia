# COMPIA

Este é um protótipo de sistema **com backend e frontend** de um e-commerce desenvolvido para a disciplina de Programação para Web I. Intitulado COMPIA, trata-se de uma **loja virtual especializada em publicações sobre Inteligência Artificial**.

O sistema atua como uma **plataforma completa de vendas**, realizando a gestão do catálogo de livros físicos, e-books e kits, controle de estoque em tempo real, fluxo de carrinho e checkout, além de gerar notificações automatizadas por e-mail e fornecer painéis dedicados para clientes e administradores.

> Link do deploy: **https://compia-webstore.vercel.app/**

## 👨‍🔧 Integrantes

- **[Filipe Magno Alves Paiva](https://github.com/magnofilipe)**
- **[Pedro Lobo Nascimento](https://github.com/lobonp)**
- **[João Victor Gouveia do Nascimento](https://github.com/joaovgouveia)**

## 💻 Tecnologias utilizadas
- **Python**: linguagem de programação principal utilizada no desenvolvimento do backend.

- **FastAPI**: framework web para a construção das APIs REST.

- **React & TypeScript**: base do frontend.

- **SQLite & SQLAlchemy**: banco de dados relacional leve e ORM utilizados para a persistência de dados e histórico de pedidos.

- **Tailwind CSS**: estilização rápida dos componentes visuais.

- **Lovable**: plataforma baseada em IA utilizada para acelerar o desenvolvimento inicial da interface web.

## 🛠️ Como executar o backend deste projeto locamente?

**Há muitos passos abaixo. Paciência é uma virtude!**

Você precisa ter as seguintes tecnologias instaladas na sua máquina: **[Node.JS](https://nodejs.org/en)**, **[npm](https://www.npmjs.com/)** e **[Python](https://www.python.org/)**. Em seguida, abra o terminal do seu computador e clone este projeto para a pasta de sua preferência:

```bash
git clone https://github.com/lobonp/compia.git
```

Em seguida, acesse a pasta do backend do projeto:

```bash
cd compia
cd backend
```

Opcionalmente (porém recomendado) é criar um ambiente virtual. Você ainda poderá instalar as dependências sem o ambiente virtual, se quiser.

```bash
python -m venv venv
```

Ative o ambiente virtual:

```bash
# Windows:
.\venv\Scripts\activate

# Linux/macOS:
source venv/bin/activate
```

Instale as dependências necessárias:

```bash
pip install -r requirements.txt
```

Em seguida, ainda na pasta de backend, renomeie o arquivo `.env.example` para `.env`. Cheque se o conteúdo do arquivo está exatamente igual a este abaixo:

```bash
DATABASE_URL=sqlite:///./compia.db
SECRET_KEY=12345
HASHING_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
UPLOAD_DIR=uploads/
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=filipemagnopaiva@gmail.com
EMAIL_PASSWORD=nvoacbezcjbqazyh
API_BASE=https://compia-production.up.railway.app/products
AUTH_BASE=https://compia-production.up.railway.app/auth
CART_BASE=https://compia-production.up.railway.app/cart
ORDER_BASE=https://compia-production.up.railway.app/orders
SHIPPING_BASE=https://compia-production.up.railway.app/shipping
```

Ainda, popule o banco de dados com o administrador:

```bash
python3 -m scripts.seed_admin
```

> ⚠️ **Importante!** Credenciais para logar como administrador na página de login:
```bash
Login: admin@email.com
Senha: admin
```

Finalmente, execute o servidor do backend:

```bash
uvicorn app.main:app --reload
```

## 🌐 Como executar o frontend deste projeto locamente?

Agora, com o backend do projeto executando, abra um novo terminal no seu computador e acesse a pasta do frontend:

```bash
cd compia
cd frontend
```

Inicie o frontend (execute um comando por vez):

```bash
# Instala as dependências do projeto
npm install

# Inicia o servidor de desenvolvimento
npm run dev
```

Por fim, clique no link local (geralmente http://localhost:8080 ou http://localhost:5173) que aparecerá após a execução do npm run dev!