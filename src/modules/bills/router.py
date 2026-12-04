from fastapi import APIRouter, File, HTTPException, UploadFile, status
from src.modules.bills.schemas import OcrResult
from src.modules.bills.service import extract_bill_data

router = APIRouter()
MAX_FILE_SIZE = 10 * 1024 * 1024
ACCEPTED_TYPES = {"image/jpeg", "image/png", "application/pdf"}

@router.post("/ocr", response_model=OcrResult)
async def read_electricity_bill(file: UploadFile = File(...)) -> OcrResult:
    if file.content_type not in ACCEPTED_TYPES:
        raise HTTPException(status_code=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE, detail="รองรับเฉพาะ JPG, PNG และ PDF")
    content = await file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE, detail="ไฟล์ต้องมีขนาดไม่เกิน 10 MB")
    if not content:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="ไม่พบข้อมูลในไฟล์")
    return extract_bill_data(content, file.content_type)
