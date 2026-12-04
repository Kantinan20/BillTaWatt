from src.modules.bills.schemas import OcrResult
def extract_bill_data(content: bytes, content_type: str) -> OcrResult:
    """OCR integration seam; keep provider and model loading outside API routes."""
    return OcrResult(confidence=0, message="บริการ OCR ยังไม่ได้กำหนดผู้ให้บริการ กรุณากรอกข้อมูลจากบิลด้วยตนเอง")
