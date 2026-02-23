# Sparrow AI — Demo Guide & Interview Prep

## Demo Prompts

**Prompt 1 — Classic beginner issue:**
> "I keep slicing the ball to the right. My grip feels tight and I feel like I'm swinging too hard."

Good for: relatable issue, gives the LLM enough to work with, produces a clean 3-bullet response every time.

---

**Prompt 2 — Technical:**
> "At the top of my backswing I lose my balance and my hips slide instead of rotate through impact."

Good for: shows the model handles technical language well.

---

**Prompt 3 — Short and vague (stress test):**
> "I top the ball a lot."

Good for: demonstrates the prompt constraint still produces structured output even with minimal input — shows the system is robust.

---

## What to Say While Demoing

**When you type the prompt:**
> "Notice the message appears instantly before the API even responds — that's the optimistic UI pattern. The user sees feedback immediately and we roll back if the call fails."

**While the typing indicator animates:**
> "The three dots are showing while we wait for the Hugging Face model to respond. This is `zephyr-7b-beta`, an open-source LLM — no OpenAI dependency."

**When the response appears:**
> "The system prompt constrains the output to exactly three bullets every time — cause, cue, drill. That consistency is intentional so the UI always renders cleanly regardless of what the user types."

**Point to the sidebar:**
> "Every submission is persisted to SQLite via SQLAlchemy and loaded into the sidebar on mount — so history survives a page refresh."

**If they ask about production:**
> "For production I'd swap SQLite for Postgres — just a one-line change to the connection string since SQLAlchemy abstracts the database layer. And I'd swap the model for a fine-tuned golf-specific model or Claude via the Anthropic API."

---

## Power Line to Drop Unprompted
> "The architecture is deliberately minimal — but every layer is swappable. The LLM, the database, the frontend framework. That's intentional for a demo that's meant to show the pattern, not the final product."

---

## Key Concepts to Know

**Optimistic UI**
Show the result immediately, rollback if the API call fails. Better UX — the user sees their message instantly. The risk is showing state that doesn't exist in the database yet, so the rollback on failure is critical.

**Prompt engineering**
LLMs are non-deterministic — the same input can produce wildly different output lengths and formats. A structured system prompt constrains the output so it's consistent, predictable, and easy to render in the UI. Also reduces token usage at scale.

**`get_db()` dependency (FastAPI)**
Opens a DB session before each request and guarantees it closes after — even if an error is thrown — using `yield`. Prevents connection leaks. Each request gets its own isolated session via `Depends(get_db)`.

**SQLite → Postgres**
SQLite is zero-config for a demo. Swapping to Postgres in production only requires changing `DATABASE_URL` — SQLAlchemy abstracts the difference.
