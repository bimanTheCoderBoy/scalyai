# Alembic cheat sheet

## Revision file anatomy

Each migration lives under `migrations/versions/` (after `alembic init migrations`).

| Piece | What it is |
|--------|------------|
| **`revision`** | Unique id of **this** migration file. |
| **`down_revision`** | Id of the **parent** migration. `None` for the first migration in the chain. |
| **`upgrade()`** | Python (and SQL) that applies the schema change **forward**. |
| **`downgrade()`** | Code that **reverses** `upgrade()` when you roll back. |

## How the chain works

- Every file points at its parent with `down_revision`.
- Alembic builds a linear history from oldest → newest.
- The DB stores the applied revision in `alembic_version`.
- **`head`** = latest revision in the chain. `upgrade head` runs every migration not yet applied.

Autogenerate compares SQLAlchemy `Base.metadata` to the live database and drafts `upgrade()` / `downgrade()` — always review before applying (Postgres enums often need hand edits).

## Commands (run from `server/`)

```bash
# Install
uv add alembic

# Initialize (creates migrations/, alembic.ini, env.py)
uv run alembic init migrations

# Generate from model vs DB diff (review the file!)
uv run alembic revision --autogenerate -m "message"

# Empty migration template (fill upgrade/downgrade by hand)
uv run alembic revision -m "message"

# Apply all pending migrations
uv run alembic upgrade head

# Show revision currently applied on the database
uv run alembic current

# Print the full revision chain
uv run alembic history
```