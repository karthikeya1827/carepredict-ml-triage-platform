from datetime import date, datetime
from typing import Optional, List
from pydantic import BaseModel, Field, ConfigDict


class PatientBase(BaseModel):
    patient_code: str = Field(..., min_length=3, max_length=50, json_schema_extra={"example": "PAT-10024"})
    full_name: str = Field(..., min_length=2, max_length=255, json_schema_extra={"example": "John Doe"})
    date_of_birth: date = Field(..., json_schema_extra={"example": "1980-05-15"})
    gender: str = Field(..., json_schema_extra={"example": "Male"})
    phone: Optional[str] = Field(None, json_schema_extra={"example": "+1-555-0199"})


class PatientCreate(PatientBase):
    pass


class PatientUpdate(BaseModel):
    full_name: Optional[str] = Field(None, min_length=2, max_length=255)
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    phone: Optional[str] = None


class PatientResponse(PatientBase):
    id: int
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)



class PaginatedPatientsResponse(BaseModel):
    items: List[PatientResponse]
    total: int
    page: int
    limit: int
    pages: int
