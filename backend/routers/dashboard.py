from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from models import ApiResponse, DashboardIncome
from database import get_db
from database_models import TransactionDB
from datetime import date


router = APIRouter(tags=["Dashboard"])

@router.get("/dashboard/income", response_model=ApiResponse[DashboardIncome])
def get_income_report(db: Session = Depends(get_db)):
    today = date.today()
    start_date = today.replace(day=1)

    rows = db.execute(
        select(TransactionDB).where(
            func.lower(TransactionDB.type) == "income",
            TransactionDB.date >= start_date,
            TransactionDB.date <= today
        )
    ).scalars().all()

    total_income = sum(row.amount for row in rows)
    categories = [row.category for row in rows]
    dates = [row.date for row in rows]

    return ApiResponse(
        status="success",
        message="Income details fetched successfully.",
        isError=False,
        data=DashboardIncome(
            amount=float(total_income),
            categories=categories,
            dates=dates
        )
    )

