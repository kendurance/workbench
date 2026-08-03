# Workbench API

A small read-only FastAPI service. The gallery's data-table and infinite-scroll
components query it directly, so those components handle real latency, real
pagination boundaries, and real error responses instead of fixtures.

## Endpoints

| Method | Path            | What it does                                       |
| ------ | --------------- | -------------------------------------------------- |
| `GET`  | `/health`       | Liveness probe                                      |
| `GET`  | `/parks`        | Filtered, sorted, paginated list                    |
| `GET`  | `/parks/{slug}` | One park, or 404                                    |

`/parks` accepts `q`, `state`, `sort` (`name` · `established` · `acres`),
`order` (`asc` · `desc`), `page`, and `page_size` (max 50). It returns
`{ items, total, page, page_size, has_more }`.

`has_more` is returned rather than leaving the client to compare `page * page_size`
against `total`. Infinite scroll needs exactly one question answered — is there
another page — and answering it on the server means the component can't get the
arithmetic wrong.

Interactive docs are generated at `/docs`.

## Running it

```bash
cd api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements-dev.txt

uvicorn app.main:app --reload --port 8000   # http://localhost:8000/docs
pytest                                       # run from inside api/
```

These tests are separate from the DSA suite — the root `pyproject.toml` limits
pytest to `dsa/`, so `pnpm test:py` at the repo root won't pick them up. Run
`pytest` from inside `api/` instead.

## Deploying

```bash
fly launch --no-deploy   # first time only, reuses the fly.toml here
fly deploy
```

Machines scale to zero when idle, so a cold request takes a second or two. The
gallery shows a loading state, which is the honest behaviour for a free tier.

Adding a new origin later means adding it to `allow_origins` in `app/main.py` —
CORS is an explicit list rather than a wildcard on purpose.
