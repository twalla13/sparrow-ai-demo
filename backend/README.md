# Sparrow AI — Backend

FastAPI server with SQLite database and Hugging Face LLM integration.

---

## First-Time Setup

**1. Create and activate a virtual environment**
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
```

**2. Install dependencies**
```bash
pip install -r requirements.txt
```

**3. Add your Hugging Face API key**

Create a `.env` file inside the `backend/` folder:
```
HF_API_KEY=your_key_here
HF_MODEL=HuggingFaceH4/zephyr-7b-beta
```

> If `HF_API_KEY` is missing the server still runs — it returns a hardcoded mock response instead of calling the model.

---

## Spin Up the Server

Every time you return to the project:

```bash
cd backend
source venv/bin/activate
uvicorn app:app --reload
```

Server runs at: `http://127.0.0.1:8000`

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/analyze` | Submit a swing description, get AI feedback |
| `GET` | `/history` | Return all past submissions, newest first |

Interactive docs available at: `http://127.0.0.1:8000/docs`

---

## Reset the Database

To clear all history and start fresh:

```bash
rm sparrow.db
```

The database file is recreated automatically on the next server start.

---

## Project Structure

```
backend/
├── app.py          # FastAPI app, endpoints, LLM call
├── models.py       # SQLAlchemy table definition
├── schemas.py      # Pydantic request/response models
├── database.py     # DB engine and session setup
├── requirements.txt
└── .env            # API keys (never commit this)
```
