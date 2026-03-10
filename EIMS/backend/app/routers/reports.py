import os
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.ext.asyncio import AsyncSession
from app.database import get_db
from app.csv_exporter import export_resolved_tickets_to_csv
from app.schemas import CSVExportResponse

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.post("/export-csv", response_model=CSVExportResponse)
async def export_csv(db: AsyncSession = Depends(get_db)):
    """Export all resolved tickets to a CSV file and return metadata."""
    result = await export_resolved_tickets_to_csv(db)
    return result


@router.get("/download-csv/{filename}")
async def download_csv(filename: str):
    """Download a previously generated CSV report file."""
    reports_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "reports")
    filepath = os.path.join(reports_dir, filename)
    if not os.path.exists(filepath):
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Report file not found.")
    return FileResponse(
        path=filepath,
        media_type="text/csv",
        filename=filename,
    )
