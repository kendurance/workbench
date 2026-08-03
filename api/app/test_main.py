from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health() -> None:
    assert client.get("/health").json() == {"status": "ok"}


def test_default_page_is_capped_and_sorted_by_name() -> None:
    body = client.get("/parks").json()
    names = [item["name"] for item in body["items"]]

    assert len(names) == 10
    assert names == sorted(names)
    assert body["has_more"] is True


def test_pagination_does_not_overlap() -> None:
    first = client.get("/parks", params={"page": 1, "page_size": 5}).json()
    second = client.get("/parks", params={"page": 2, "page_size": 5}).json()

    first_slugs = {item["slug"] for item in first["items"]}
    second_slugs = {item["slug"] for item in second["items"]}

    assert first_slugs.isdisjoint(second_slugs)
    assert first["total"] == second["total"]


def test_last_page_reports_no_more() -> None:
    total = client.get("/parks").json()["total"]
    last_page = -(-total // 10)  # ceiling division
    body = client.get("/parks", params={"page": last_page}).json()

    assert body["has_more"] is False


def test_search_matches_name_or_state() -> None:
    by_name = client.get("/parks", params={"q": "canyon"}).json()
    assert {item["slug"] for item in by_name["items"]} >= {"bryce-canyon", "grand-canyon"}

    by_state = client.get("/parks", params={"q": "ut"}).json()
    assert all(item["state"] == "UT" for item in by_state["items"])


def test_search_with_no_matches_returns_empty_page_not_error() -> None:
    body = client.get("/parks", params={"q": "zzzz"}).json()

    assert body["items"] == []
    assert body["total"] == 0
    assert body["has_more"] is False


def test_sort_descending_by_acres() -> None:
    body = client.get("/parks", params={"sort": "acres", "order": "desc"}).json()
    acres = [item["acres"] for item in body["items"]]

    assert acres == sorted(acres, reverse=True)


def test_page_size_over_the_cap_is_rejected() -> None:
    assert client.get("/parks", params={"page_size": 500}).status_code == 422


def test_unknown_sort_field_is_rejected() -> None:
    assert client.get("/parks", params={"sort": "elevation"}).status_code == 422


def test_unknown_slug_is_a_404() -> None:
    assert client.get("/parks/atlantis").status_code == 404
