# WattWise AI — API Reference

Base URL (local FastAPI dev): `http://127.0.0.1:8001/api`
Base URL (Docker / Nginx):     `http://localhost:8080/api`

Interactive docs (local): `http://127.0.0.1:8001/docs` | `http://127.0.0.1:8001/redoc`

---

## Health

### `GET /api/health`

Returns `200 OK` when the backend is running.

```json
{ "status": "ok" }
```

---

## Bills

### `POST /api/bills/ocr`

Upload a bill image or PDF; returns OCR-extracted fields (`OcrResult`).

**Request**
- Content-Type: `multipart/form-data`
- Field: `file` — `image/jpeg`, `image/png`, or `application/pdf`, max 10 MB

**Response `200`**
```json
{
  "billing_period": null,
  "usage_kwh": null,
  "amount_baht": null,
  "confidence": 0.0,
  "message": "บริการ OCR ยังไม่ได้กำหนดผู้ให้บริการ กรุณากรอกข้อมูลจากบิลด้วยตนเอง"
}
```

**Error Responses**
- `400 Bad Request` — Empty file (`ไม่พบข้อมูลในไฟล์`)
- `413 Request Entity Too Large` — File exceeds 10 MB (`ไฟล์ต้องมีขนาดไม่เกิน 10 MB`)
- `415 Unsupported Media Type` — Unsupported MIME type (`รองรับเฉพาะ JPG, PNG และ PDF`)

> **Note:** `src/modules/bills/service.py` is currently a stub (`confidence=0`). Connect PaddleOCR or Google Vision before enabling in production.

---

## Frontend config (`public/config.js`)

`public/config.js` sets `window.WATTWISE_CONFIG.apiBaseUrl` automatically based on origin:
- `file://` → `""` (demo mode)
- `http://127.0.0.1:8000` / `http://localhost:8000` → `"http://127.0.0.1:8001/api"`
- Nginx / Docker (`:8080`) → `"/api"`
