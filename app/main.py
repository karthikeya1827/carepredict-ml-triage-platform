import time
from fastapi import FastAPI, Request, status
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core.config import settings
from app.core.database import engine, Base
from app.schemas.assessment import MEDICAL_DISCLAIMER
from app.api import auth, patients, assessments, predictions, analytics

# Create database tables if they do not exist
Base.metadata.create_all(bind=engine)

description = f"""
### CarePredict — ML-Based Patient Risk Monitoring & Triage API

CarePredict is a healthcare-focused REST API demonstrating production-grade Python backend engineering, Machine Learning triage prediction, SQLAlchemy ORM data modeling, and role-based access control.

> ⚠️ **MEDICAL DISCLAIMER & INTENDED USE**
> {MEDICAL_DISCLAIMER}

#### Key Features:
* **JWT OAuth2 Authentication**: Secure registration, login, and role-based authorization (ADMIN, DOCTOR, STAFF).
* **Patient Management**: Full CRUD operations with code/name search and pagination.
* **Clinical Assessment Triage**: Automated ML risk classification (LOW, MEDIUM, HIGH) with probability scores.
* **Longitudinal Risk Tracking**: Historical patient triage tracking over time.
* **Population Analytics**: Aggregated risk distributions, high-risk flags, and vital statistics.
"""

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=description,
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json"
)

# CORS Middleware configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.middleware("http")
async def add_process_time_header(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = time.time() - start_time
    response.headers["X-Process-Time"] = f"{process_time:.4f}s"
    return response



# Global Exception Handlers
@app.exception_handler(StarletteHTTPException)
def http_exception_handler(request: Request, exc: StarletteHTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "status_code": exc.status_code,
            "detail": exc.detail,
            "error": "HTTP Exception"
        }
    )


@app.exception_handler(RequestValidationError)
def validation_exception_handler(request: Request, exc: RequestValidationError):
    errors = []
    for err in exc.errors():
        field = " -> ".join([str(loc) for loc in err["loc"]])
        errors.append({"field": field, "message": err["msg"]})
        
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "status_code": 422,
            "detail": "Input validation failure.",
            "errors": errors,
            "error": "ValidationError"
        }
    )


@app.exception_handler(Exception)
def generic_exception_handler(request: Request, exc: Exception):
    # Hide internal database & system stack traces from client
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "status_code": 500,
            "detail": "An internal server error occurred.",
            "error": "InternalServerError"
        }
    )


# Mount API Routers
app.include_router(auth.router, prefix=settings.API_V1_STR)
app.include_router(patients.router, prefix=settings.API_V1_STR)
app.include_router(assessments.router, prefix=settings.API_V1_STR)
app.include_router(predictions.router, prefix=settings.API_V1_STR)
app.include_router(analytics.router, prefix=settings.API_V1_STR)


@app.get("/", tags=["Health"])
def root():
    return {
        "name": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "online",
        "docs": "/docs",
        "disclaimer": MEDICAL_DISCLAIMER
    }


@app.get("/health", tags=["Health"])
def health_check():
    return {"status": "healthy"}
