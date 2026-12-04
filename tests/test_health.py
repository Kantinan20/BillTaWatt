from fastapi.testclient import TestClient

from src.main import create_app


def test_health_check_returns_ok() -> None:
    response = TestClient(create_app()).get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}
