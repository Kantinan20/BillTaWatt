from pydantic import BaseModel, Field
class OcrResult(BaseModel):
    billing_period: str | None = None
    usage_kwh: float | None = Field(default=None, ge=0)
    amount_baht: float | None = Field(default=None, ge=0)
    confidence: float = Field(ge=0, le=1)
    message: str
