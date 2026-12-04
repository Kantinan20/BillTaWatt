# WattWise AI

เว็บวิเคราะห์ค่าไฟบ้านพักอาศัย พร้อม AI อ่านบิล และ Dashboard การใช้ไฟฟ้าแบบละเอียด

## โครงสร้างโปรเจค

```text
electric and Ai/
├── public/                       # Static web app + Nginx config
│   ├── src/
│   │   ├── pages/                # Page entry points
│   │   │   ├── home.js           # index.html logic
│   │   │   └── dashboard.js      # dashboard.html logic
│   │   ├── components/           # Reusable UI components
│   │   │   ├── DonutChart.js
│   │   │   ├── BarChart.js
│   │   │   ├── Heatmap.js
│   │   │   └── Toast.js
│   │   ├── services/             # HTTP / API layer
│   │   │   └── api.js
│   │   ├── store/                # Shared state + localStorage persistence
│   │   │   └── state.js
│   │   └── utils/                # Pure helper functions
│   │       ├── format.js
│   │       └── seed.js
│   ├── styles/
│   │   └── app.css               # Tailwind CSS theme and components
│   ├── index.html
│   ├── dashboard.html
│   ├── config.js                 # Runtime API URL selector
│   ├── nginx.conf                # Nginx reverse proxy (/api -> backend)
│   └── Dockerfile                # Tailwind build + Nginx image
│
├── src/                          # FastAPI backend
│   ├── config/
│   │   └── settings.py           # Environment & CORS settings
│   ├── modules/
│   │   ├── bills/                # OCR router, schemas, service stub
│   │   └── health/               # Health check endpoint
│   └── main.py                   # App factory + router registration
│
├── tests/                        # Pytest API test suite
│   ├── test_health.py
│   └── test_bills.py
│
├── docs/
│   ├── ARCHITECTURE.md
│   └── API.md
│
├── scripts/
│   └── dev.ps1                   # Developer task runner
├── package.json                  # Vite and Tailwind commands
├── package-lock.json
├── vite.config.mjs
│
├── requirements.txt
├── requirements-dev.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

## รันสำหรับพัฒนา

### 1. Frontend (Vite + Tailwind พร้อม Live Reload พอร์ต 8000)

```powershell
npm install
npm run dev
# หรือ
.\scripts\dev.ps1
```

เปิด http://127.0.0.1:8000 — Vite จะอัปเดตหน้าเว็บเมื่อบันทึกไฟล์ HTML, CSS หรือ JavaScript
Tailwind CSS จะถูก compile โดย Vite โดยอัตโนมัติ
รัน `npm run build` เพื่อสร้างไฟล์ production ของทั้งหน้าแรกและ Dashboard ใน `dist/`

### 2. Backend (FastAPI พอร์ต 8001)

```powershell
.\scripts\dev.ps1 backend
```

API Docs: http://127.0.0.1:8001/docs · Health check: `GET /api/health`

### 3. รัน Test

```powershell
.\scripts\dev.ps1 test
```

### 4. Full stack ด้วย Docker

```powershell
Copy-Item .env.example .env   # แก้ไข ALLOWED_ORIGINS_RAW ตามโดเมนจริง
docker compose up --build -d
```

เว็บไซต์: http://localhost:8080 (Nginx ส่ง `/api/*` ไปยัง FastAPI ภายใน container network)

## เอกสารเพิ่มเติม

- สถาปัตยกรรมระบบ: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- ข้อมูล API Endpoints: [docs/API.md](docs/API.md)

## สถานะ OCR

`POST /api/bills/ocr` พร้อมตรวจสอบชนิดไฟล์ (JPG, PNG, PDF) และขนาด (≤ 10 MB) แล้ว แต่ `src/modules/bills/service.py` ยังเป็น integration seam (`confidence=0`) ต้องเชื่อม **PaddleOCR** หรือ **Google Vision** ก่อนใช้งานจริง
