from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_db
from database_models import BudgetDB
from models import ApiResponse, Budget, BudgetCreate

router = APIRouter(tags=["Budgets"])


@router.get("/budgets", response_model=ApiResponse[list[Budget]])
def get_budgets(db: Session = Depends(get_db)):
    # Alphabetical by category, so the order stays the same between loads
    rows = db.scalars(select(BudgetDB).order_by(func.lower(BudgetDB.category), BudgetDB.period)).all()
    return ApiResponse(
        status="success",
        message="Budgets fetched successfully",
        isError=False,
        data=[Budget.model_validate(row) for row in rows],
    )


@router.post("/budget", response_model=ApiResponse[Budget], status_code=201)
def create_budget(budget_data: BudgetCreate, db: Session = Depends(get_db)):
    # One budget per category and period: a second "Food, monthly" would make it unclear which limit applies
    duplicate = db.scalar(
        select(BudgetDB).where(
            func.lower(BudgetDB.category) == budget_data.category.lower(),
            BudgetDB.period == budget_data.period,
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail=f"You already have a {duplicate.period} budget for {duplicate.category}.",
        )

    new_budget = BudgetDB(**budget_data.model_dump())
    db.add(new_budget)
    db.commit()
    db.refresh(new_budget)
    return ApiResponse(
        status="success",
        message="Budget created successfully",
        isError=False,
        data=Budget.model_validate(new_budget),
    )
