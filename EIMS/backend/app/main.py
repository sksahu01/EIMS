import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import init_db, AsyncSessionLocal
from app.routers import users, incidents, reports
from app.background_tasks import monitor_all_open_high_priority

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("eims")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup and shutdown events."""
    logger.info("🚀 EIMS Backend starting up...")
    await init_db()
    logger.info("✅ Database initialized.")
    # Check existing SLA breaches on startup
    await monitor_all_open_high_priority(AsyncSessionLocal)
    yield
    logger.info("🛑 EIMS Backend shutting down.")


app = FastAPI(
    title="Enterprise Incident Management System",
    description=(
        "A corporate ticketing platform for reporting, tracking, and resolving technical incidents. "
        "Built with FastAPI (async), SQLAlchemy ORM, and Pydantic validation."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# CORS – allow the React dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://localhost:8001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(users.router)
app.include_router(incidents.router)
app.include_router(reports.router)


@app.get("/", tags=["Health"])
async def root():
    return {
        "app": "Enterprise Incident Management System",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "healthy"}
