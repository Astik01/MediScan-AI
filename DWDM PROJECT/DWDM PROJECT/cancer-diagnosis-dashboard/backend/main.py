"""
MediScan AI — FastAPI Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

load_dotenv()

from database import engine, Base
from routers import auth, patients, predict, analytics

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MediScan AI",
    description="Cancer Diagnosis Intelligence Dashboard API",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS — allow frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(predict.router)
app.include_router(analytics.router)


@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "app": "MediScan AI",
        "version": "1.0.0",
    }
