# Compia Backend
> UFCG / Programção para Web - 2025.2

## Pre-requisitos
- Python 3.14
- Subir o BD

## Como rodar, passo a passo

### Passo #01

Clona o repositório.

```bash
> git clone https://github.com/lobonp/compia
```

### Passo #02

Entra no diretório do backend.

```bash
> cd backend
```

### Passo #03

Prepara o ambeinte.

#### 3.1

Você precisa criar e preencher o arquivo `.env` que contém as variáveis de ambiente necessárias para o projeto poder rodar.
No diretório `/backend/` (provavelmente você está nele), existe um template do `.env` chamado `.env.example`.

#### 3.2

Cria um ambiente virtual com o Python 3.14 e ativa ele.

```bash
> python3.14 -m venv venv
> source venv/bin/activate
```

> Obs: Esse passo é opcional, mas eu recomendo fortemente segui-lo.

#### 3.3

Instalar as dependências.

```bash
> pip install -r requirements.txt
```

### Passo #04

Inicialize o servidor usando o uvicorn

```bash
> uvicorn app.main:app --reload
```

Parabéns o seu servidor está rodando (provavelmente).

## Observações

### Usando o Swagger

Entre em: http://localhost:8000/docs <br>
Provavelmente vai estar rodando aí, a não ser que você tenha subido ele em outra porta.

### Lembre de iniciar o BD

Se você não estiver com o bd rodando, provavelmente algo vai quebrar.

---