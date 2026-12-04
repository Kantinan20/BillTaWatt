from fastapi.testclient import TestClient

from src.main import create_app

client = TestClient(create_app())


def test_ocr_accepts_valid_image_and_returns_schema() -> None:
    response = client.post(
        "/api/bills/ocr",
        files={"file": ("bill.png", b"fake-png-bytes", "image/png")},
    )
    assert response.status_code == 200
    payload = response.json()
    assert payload["confidence"] == 0
    assert "message" in payload


def test_ocr_rejects_unsupported_media_type() -> None:
    response = client.post(
        "/api/bills/ocr",
        files={"file": ("bill.txt", b"hello", "text/plain")},
    )
    assert response.status_code == 415


def test_ocr_rejects_empty_file() -> None:
    response = client.post(
        "/api/bills/ocr",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert response.status_code == 400


def test_ocr_rejects_oversized_file() -> None:
    oversized = b"x" * (10 * 1024 * 1024 + 1)
    response = client.post(
        "/api/bills/ocr",
        files={"file": ("huge.jpg", oversized, "image/jpeg")},
    )
    assert response.status_code == 413
