from datetime import date
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_db
from database_models import TransactionDB
from models import ApiResponse, TotalIncomeResponse, TotalSpendingResponse


router = APIRouter(tags=["Reports"])

ALLOWED_MONTHS = (1, 3, 6, 12)


def period_start(selected_month: int, today: date) -> date:
    """First day of the month `selected_month - 1` months before today's month.

    e.g. today Dec 23 2026: 1 → Dec 1 2026, 3 → Oct 1 2026, 12 → Jan 1 2026.
    """
    months = today.year * 12 + (today.month - 1) - (selected_month - 1)
    return date(months // 12, months % 12 + 1, 1)


@router.get("/total-income/{selected_month}", response_model=ApiResponse[TotalIncomeResponse])
def get_total_income(
    selected_month: int,
    db: Session = Depends(get_db)
):
    """Total income from the start of the period through today, and the
    average per calendar month (total / selected_month)."""

    if selected_month not in ALLOWED_MONTHS:
        raise HTTPException(
            status_code=400,
            detail="selected_month must be 1, 3, 6, or 12."
        )

    today = date.today()

    # The database adds the amounts up; type is matched case-insensitively.
    total_income = db.scalar(
        select(func.coalesce(func.sum(TransactionDB.amount), 0)).where(
            func.lower(TransactionDB.type) == "income",
            TransactionDB.date >= period_start(selected_month, today),
            TransactionDB.date <= today,
        )
    )

    if total_income == 0:
        return ApiResponse(
            status="success",
            message="No income transactions found.",
            isError=False,
            data=TotalIncomeResponse(total_income=0.0, average_income=0.0),
        )

    return ApiResponse(
        status="success",
        message="Total income and average income fetched successfully.",
        isError=False,
        data=TotalIncomeResponse(
            total_income=float(total_income),
            average_income=float(total_income / selected_month),
        ),
    )


@router.get("/total-spending/{selected_month}", response_model=ApiResponse[TotalSpendingResponse])
def get_total_spending(
    selected_month: int,
    db: Session = Depends(get_db)
):
    """Total spending from the start of the period through today, and the
    average per calendar month (total / selected_month)."""

    if selected_month not in ALLOWED_MONTHS:
        raise HTTPException(
            status_code=400,
            detail="selected_month must be 1, 3, 6, or 12."
        )

    today = date.today()

    # The database adds the amounts up; type is matched case-insensitively.
    total_spending = db.scalar(
        select(func.coalesce(func.sum(TransactionDB.amount), 0)).where(
            func.lower(TransactionDB.type) == "expense",
            TransactionDB.date >= period_start(selected_month, today),
            TransactionDB.date <= today,
        )
    )

    if total_spending == 0:
        return ApiResponse(
            status="success",
            message="No spending transactions found.",
            isError=False,
            data=TotalSpendingResponse(total_spending=0.0, average_spending=0.0),
        )

    return ApiResponse(
        status="success",
        message="Total spending and average spending fetched successfully.",
        isError=False,
        data=TotalSpendingResponse(
            total_spending=float(total_spending),
            average_spending=float(total_spending / selected_month),
        ),
    )
