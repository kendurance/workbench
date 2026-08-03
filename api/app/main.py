"""Workbench API.

A small read-only service that the component gallery queries for real. The
data-table and infinite-scroll components in the gallery hit these endpoints
rather than a fixture, so their loading, empty, and error states are the ones a
real network actually produces.
"""

from typing import Annotated, Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from .data import PARKS, Park

app = FastAPI(
    title="Workbench API",
    version="0.1.0",
    summary="Read-only reference data for the component gallery.",
)

# The gallery is served from GitHub Pages, which is a different origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://kendurance.github.io",
    ],
    allow_methods=["GET"],
    allow_headers=["*"],
)

SortField = Literal["name", "established", "acres"]


class ParkOut(BaseModel):
    slug: str
    name: str
    state: str
    established: int
    acres: int


class Page(BaseModel):
    items: list[ParkOut]
    total: int
    page: int
    page_size: int
    has_more: bool


def _to_out(park: Park) -> ParkOut:
    return ParkOut(
        slug=park.slug,
        name=park.name,
        state=park.state,
        established=park.established,
        acres=park.acres,
    )


@app.get("/health", tags=["meta"])
def health() -> dict[str, str]:
    """Liveness check for the platform's health probe."""
    return {"status": "ok"}


@app.get("/parks", response_model=Page, tags=["parks"])
def list_parks(
    q: Annotated[str, Query(description="Case-insensitive match on name or state.")] = "",
    state: Annotated[str, Query(description="Two-letter state code.", max_length=2)] = "",
    sort: Annotated[SortField, Query(description="Field to sort by.")] = "name",
    order: Annotated[Literal["asc", "desc"], Query()] = "asc",
    page: Annotated[int, Query(ge=1)] = 1,
    page_size: Annotated[int, Query(ge=1, le=50)] = 10,
) -> Page:
    """Filtered, sorted, paginated list of parks."""
    results = PARKS

    if q:
        needle = q.strip().lower()
        results = [
            park
            for park in results
            if needle in park.name.lower() or needle in park.state.lower()
        ]

    if state:
        code = state.strip().upper()
        results = [park for park in results if park.state == code]

    results = sorted(
        results,
        key=lambda park: getattr(park, sort),
        reverse=order == "desc",
    )

    total = len(results)
    start = (page - 1) * page_size
    window = results[start : start + page_size]

    return Page(
        items=[_to_out(park) for park in window],
        total=total,
        page=page,
        page_size=page_size,
        has_more=start + page_size < total,
    )


@app.get("/parks/{slug}", response_model=ParkOut, tags=["parks"])
def get_park(slug: str) -> ParkOut:
    """Single park by slug."""
    for park in PARKS:
        if park.slug == slug:
            return _to_out(park)

    raise HTTPException(status_code=404, detail=f"No park with slug {slug!r}")
