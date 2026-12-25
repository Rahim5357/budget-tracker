from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import select, func
from models import ApiResponse, DashboardIncome, DashboardSpending, DashboardSpendingByCategory
from database import get_db
from database_models import TransactionDB, BudgetDB
import calendar
from datetime import date
from decimal import Decimal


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


def previous_month_start(day: date) -> date:
    """The 1st of the month before the one that contains day."""
    if day.month == 1:
        return date(day.year - 1, 12, 1)
    return date(day.year, day.month - 1, 1)


def same_day_last_month(day: date) -> date:
    """The same day of the month, one month back, capped at that month's
    last day (31 March -> 28 or 29 February)."""
    first_day = previous_month_start(day)
    last_day = calendar.monthrange(first_day.year, first_day.month)[1]
    return first_day.replace(day=min(day.day, last_day))


def total_spending(db: Session, start: date, end: date) -> Decimal:
    """Sum of expenses from start through end; 0 when there are none."""
    return db.scalar(
        select(func.coalesce(func.sum(TransactionDB.amount), 0)).where(
            func.lower(TransactionDB.type) == "expense",
            TransactionDB.date >= start,
            TransactionDB.date <= end,
        )
    )


@router.get("/dashboard/spending", response_model=ApiResponse[DashboardSpending])
def get_spending_report(db: Session = Depends(get_db)):
    """Spending from the 1st of this month through today, compared with the
    same days of last month, so a part month is never set against a whole one."""
    today = date.today()

    current = total_spending(db, today.replace(day=1), today)
    previous = total_spending(db, previous_month_start(today), same_day_last_month(today))

    # No spending last month means there is nothing to compare with.
    change = None
    if previous:
        change = round(float(abs(current - previous) / previous * 100), 1)

    return ApiResponse(
        status="success",
        message="Spending details fetched successfully.",
        isError=False,
        data=DashboardSpending(
            amount=float(current),
            percentage=change,
            is_raised=current > previous,
            last_month=previous_month_start(today).strftime("%B"),
        ),
    )



@router.get("/dashboard/spending-by-category", response_model=ApiResponse[list[DashboardSpendingByCategory]])
def get_spending_by_category(db: Session = Depends(get_db)):
    """Every monthly budget with what has been spent in its category from the 1st
    of this month through today, biggest limit first. Weekly, quarterly and yearly
    budgets are left out, since they don't line up with a calendar month."""
    today = date.today()

    # One total per category; categories match ignoring case and surrounding spaces.
    category_key = func.lower(func.trim(TransactionDB.category))
    spent_by_category = dict(
        db.execute(
            select(category_key, func.sum(TransactionDB.amount))
            .where(
                func.lower(TransactionDB.type) == "expense",
                TransactionDB.date >= today.replace(day=1),
                TransactionDB.date <= today,
            )
            .group_by(category_key)
        ).all()
    )

    budgets = db.scalars(
        select(BudgetDB)
        .where(func.lower(BudgetDB.period) == "monthly")
        .order_by(BudgetDB.limit_amount.desc(), func.lower(BudgetDB.category))
    ).all()

    return ApiResponse(
        status="success",
        message="Spending by category fetched successfully.",
        isError=False,
        data=[
            DashboardSpendingByCategory(
                id=budget.id,
                category=budget.category,
                spending=float(spent_by_category.get(budget.category.strip().lower(), 0)),
                budget=float(budget.limit_amount),
                alert_percent=budget.alert_percent,
            )
            for budget in budgets
        ],
    )
