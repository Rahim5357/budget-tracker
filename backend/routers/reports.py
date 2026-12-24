from calendar import monthrange
from datetime import date
from decimal import Decimal
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_db
from database_models import TransactionDB
from models import ApiResponse, MonthlySpendingResponse, TotalIncomeResponse, TotalSpendingResponse, BiggestSpendingResponse, WhereMoneyWentResponse


router = APIRouter(tags=["Reports"])

ALLOWED_MONTHS = (1, 3, 6, 12)

# Name used for expenses saved without a category, like the Reports page.
UNCATEGORISED = "Uncategorised"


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


@router.get("/biggest-spending/{selected_month}", response_model=ApiResponse[BiggestSpendingResponse])
def get_biggest_spending(selected_month: int, db: Session = Depends(get_db)):
    """The month with the highest spending in the period, that month's total
    spending, and its highest spending category."""

    if selected_month not in ALLOWED_MONTHS:
        raise HTTPException(
            status_code=400,
            detail="selected_month must be 1, 3, 6, or 12."
        )

    today = date.today()
    start_date = period_start(selected_month, today)

    # Query 1: Find the highest spending month
    total_spending = func.coalesce(
        func.sum(TransactionDB.amount), 0
    )

    result = db.execute(
        select(
            func.date_trunc("month", TransactionDB.date).label("month"),
            total_spending.label("total_spending")
        ).where(
            func.lower(TransactionDB.type) == "expense",
            TransactionDB.date >= start_date,
            TransactionDB.date <= today,
        ).group_by(
            func.date_trunc("month", TransactionDB.date)
        ).order_by(
            total_spending.desc(),
            func.date_trunc("month", TransactionDB.date).desc()
        ).limit(1)
    ).first()

    if result is None:
        return ApiResponse(
            status="success",
            message="No spending transactions found.",
            isError=False,
            data=BiggestSpendingResponse(
                amount=0.0,
                month="N/A",
                category="N/A"
            ),
        )

    # Query 2: Find the highest spending category in that month
    month_start = result.month.date()

    if month_start.month == 12:
        next_month = month_start.replace(
            year=month_start.year + 1,
            month=1
        )
    else:
        next_month = month_start.replace(
            month=month_start.month + 1
        )

    # Categories are grouped case-insensitively ("Food" and "food" are one);
    # min() picks one spelling to return. Like the month total, stop at today.
    category_total = func.sum(TransactionDB.amount)
    category_name = func.min(TransactionDB.category)

    category_result = db.execute(
        select(
            category_name.label("category"),
            category_total.label("category_total")
        ).where(
            func.lower(TransactionDB.type) == "expense",
            TransactionDB.date >= month_start,
            TransactionDB.date < next_month,
            TransactionDB.date <= today,
        ).group_by(
            func.lower(TransactionDB.category)
        ).order_by(
            category_total.desc(),
            category_name,  # a tie picks the same category every time
        ).limit(1)
    ).first()

    return ApiResponse(
        status="success",
        message="Biggest spending details fetched successfully.",
        isError=False,
        data=BiggestSpendingResponse(
            amount=float(result.total_spending),
            month=result.month.strftime("%B"),
            category=category_result.category if category_result else "N/A"
        ),
    )


def month_end(first_day: date) -> date:
    """Last day of the month that `first_day` is in."""
    return first_day.replace(day=monthrange(first_day.year, first_day.month)[1])


def report_buckets(selected_month: int, today: date) -> list[tuple[date, date]]:
    """(first day, last day) of each row in the period, oldest first.

    A one-month report is split into weeks: 1-7, 8-14, 15-21 and 22 to the
    month's end. Longer reports have one row per calendar month.
    """
    start = period_start(selected_month, today)

    if selected_month == 1:
        return [
            (start, start.replace(day=7)),
            (start.replace(day=8), start.replace(day=14)),
            (start.replace(day=15), start.replace(day=21)),
            (start.replace(day=22), month_end(start)),
        ]

    buckets = []
    for offset in range(selected_month):
        months = start.year * 12 + (start.month - 1) + offset
        first_day = date(months // 12, months % 12 + 1, 1)
        buckets.append((first_day, month_end(first_day)))
    return buckets


@router.get("/monthly-spending/{selected_month}", response_model=ApiResponse[list[MonthlySpendingResponse]])
def get_monthly_spending(selected_month: int, db: Session = Depends(get_db)):
    """Income, expenses, saved and savings rate for each month in the period
    (each week for a one-month report), oldest first. Every month or week
    is included, with zeros when nothing was recorded. Counts up to today."""

    if selected_month not in ALLOWED_MONTHS:
        raise HTTPException(
            status_code=400,
            detail="selected_month must be 1, 3, 6, or 12."
        )

    today = date.today()
    buckets = report_buckets(selected_month, today)

    # One total per day and type; at most 366 days x 2 types, so the rows
    # are put into their month or week here rather than in SQL.
    daily_totals = db.execute(
        select(
            TransactionDB.date,
            func.lower(TransactionDB.type).label("type"),
            func.sum(TransactionDB.amount).label("total"),
        ).where(
            func.lower(TransactionDB.type).in_(("income", "expense")),
            TransactionDB.date >= buckets[0][0],
            TransactionDB.date <= today,
        ).group_by(
            TransactionDB.date,
            func.lower(TransactionDB.type),
        )
    ).all()

    totals = [{"income": Decimal(0), "expense": Decimal(0)} for _ in buckets]
    for row in daily_totals:
        for index, (first_day, last_day) in enumerate(buckets):
            if first_day <= row.date <= last_day:
                totals[index][row.type] += row.total
                break

    response_list = []
    for (first_day, last_day), total in zip(buckets, totals):
        income = total["income"]
        expenses = total["expense"]
        saved = income - expenses
        response_list.append(MonthlySpendingResponse(
            start_date=first_day,
            end_date=last_day,
            income=float(income),
            expenses=float(expenses),
            saved=float(saved),
            savings_rate=float(saved / income) if income > 0 else None,
        ))

    return ApiResponse(
        status="success",
        message="Monthly spending details fetched successfully.",
        isError=False,
        data=response_list
    )


@router.get("/where-money-went/{selected_month}", response_model=ApiResponse[list[WhereMoneyWentResponse]])
def get_where_money_went(selected_month: int, db: Session = Depends(get_db)):
    """Total spending per category in the period, biggest first. Categories
    with no spending are not included; a blank category is "Uncategorised"."""

    if selected_month not in ALLOWED_MONTHS:
        raise HTTPException(
            status_code=400,
            detail="selected_month must be 1, 3, 6, or 12."
        )

    today = date.today()
    start_date = period_start(selected_month, today)

    # Categories are grouped ignoring case and surrounding spaces ("Food",
    # "food" and "Food " are one); min() picks one spelling to return.
    # Counts up to today, like the other report endpoints.
    trimmed_category = func.trim(TransactionDB.category)
    category_total = func.sum(TransactionDB.amount)
    category_name = func.min(trimmed_category)

    results = db.execute(
        select(
            category_name.label("category"),
            category_total.label("total")
        ).where(
            func.lower(TransactionDB.type) == "expense",
            TransactionDB.date >= start_date,
            TransactionDB.date <= today,
        ).group_by(
            func.lower(trimmed_category)
        ).order_by(
            category_total.desc(),
            category_name,  # a tie picks the same category every time
        )
    ).all()

    response_list = [
        WhereMoneyWentResponse(
            category=row.category or UNCATEGORISED,
            amount=float(row.total),
        )
        for row in results
    ]

    return ApiResponse(
        status="success",
        message="Where money went details fetched successfully.",
        isError=False,
        data=response_list
    )