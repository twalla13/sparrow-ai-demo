# Sparrow AI — Architecture & Interview Notes

## Stack Overview

| Layer    | Technology                                      |
| -------- | ----------------------------------------------- |
| Frontend | React 18, TypeScript, Vite, pure CSS            |
| Backend  | Python, FastAPI, SQLAlchemy ORM                 |
| Database | SQLite (`sparrow.db`)                           |
| AI Model | Hugging Face `zephyr-7b-beta` via Inference API |

---

## Backend

### `database.py`

- Creates a SQLite file (`sparrow.db`) via SQLAlchemy
- `SessionLocal` is a factory that produces one DB session per request
- `Base` is the ORM base class all models inherit from

### `models.py`

- Defines the `SwingFeedback` table: `id`, `input_text`, `feedback_text`, `created_at`
- SQLAlchemy maps this Python class → SQL table automatically on startup

### `schemas.py`

- Pydantic models for request/response validation
- `FeedbackCreate` — incoming request (just `input_text`)
- `FeedbackResponse` — outgoing response (all 4 fields); `from_attributes=True` lets it serialize SQLAlchemy rows directly

### `app.py` — API Endpoints

**`POST /analyze`**

- Accepts user's swing description
- Calls Hugging Face `zephyr-7b-beta` with a strict system prompt
- Saves result to DB, returns the saved row
- Falls back to a hardcoded mock response if `HF_API_KEY` is missing

**`GET /history`**

- Queries all rows ordered newest-first
- Returns full list as JSON

**Supporting patterns:**

- `get_db()` dependency: yields one session per request, always closes it (even on error)
- CORS middleware allows requests from `localhost:5173` (the Vite dev server)

---

## Frontend

### State Shape

```ts
type Feedback = {
  id: number;
  input_text: string;
  feedback_text: string;
  created_at: string;
};
type Message = { role: "user" | "coach"; text: string; created_at: string };
```

- `messages: Message[]` — the chat thread, flattened from history as alternating user/coach pairs
- `history: Feedback[]` — raw backend data used to populate the sidebar
- `loading: boolean` — controls the typing indicator and disables the send button

### Data Flow

**On mount:**
`GET /history` → converts each `Feedback` into 2 `Message` entries (user + coach) → populates both the chat thread and sidebar

**On submit:**

1. Optimistically appends the user bubble immediately
2. `POST /analyze` fires in the background
3. Typing indicator (3-dot bounce animation) shows while waiting
4. Coach bubble appended on success; optimistic user bubble removed on failure
5. Sidebar refreshed via `GET /history`

### UI Details

- **Auto-scroll:** `useRef` + `scrollIntoView` triggers on every message/loading state change
- **Auto-resize textarea:** reads `scrollHeight`, caps at 160px
- **Keyboard:** Enter submits · Shift+Enter adds a new line
- **Theme:** Dark (`#0d0d0d` bg), golf-green accent (`#166534` user bubble, `#16a34a` send button)

---
