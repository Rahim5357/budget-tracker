from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from database import get_db
from database_models import CategoryDB
from models import ApiResponse, Category, CategoryCreate

router = APIRouter(tags=["Categories"])


@router.get("/categories", response_model=ApiResponse[list[Category]])
def get_categories(db: Session = Depends(get_db)):
    # Oldest first, in the order they were created
    rows = db.scalars(select(CategoryDB).order_by(CategoryDB.created_at.asc())).all()
    return ApiResponse(
        status="success",
        message="Categories fetched successfully",
        isError=False,
        data=[Category.model_validate(row) for row in rows],
    )


@router.post("/category", response_model=ApiResponse[Category], status_code=201)
def create_category(category_data: CategoryCreate, db: Session = Depends(get_db)):
    # One category per name, ignoring case: "food" and "Food" are the same category
    duplicate = db.scalar(
        select(CategoryDB).where(
            func.lower(CategoryDB.name) == category_data.name.lower(),
        )
    )
    if duplicate:
        raise HTTPException(
            status_code=409,
            detail=f"You already have a category named {duplicate.name}.",
        )

    new_category = CategoryDB(**category_data.model_dump())
    db.add(new_category)
    db.commit()
    db.refresh(new_category)
    return ApiResponse(
        status="success",
        message="Category created successfully",
        isError=False,
        data=Category.model_validate(new_category),
    )
