from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import get_db
from database_models import AlertDB
from models import ApiResponse, Alert, AlertCreate

router = APIRouter(tags=["Alerts"])


@router.get("/alerts", response_model=ApiResponse[list[Alert]])
def get_alerts(db: Session = Depends(get_db)):
    # Lowest threshold first
    rows = db.scalars(select(AlertDB).order_by(AlertDB.threshold_amount.asc())).all()
    return ApiResponse(
        status="success",
        message="Alerts fetched successfully",
        isError=False,
        data=[Alert.model_validate(row) for row in rows],
    )


@router.post("/alert", response_model=ApiResponse[Alert], status_code=201)
def create_alert(alert_data: AlertCreate, db: Session = Depends(get_db)):
    # One alert per threshold amount
    duplicate = db.scalar(
        select(AlertDB).where(AlertDB.threshold_amount == alert_data.threshold_amount)
    )
    if duplicate:
        raise_duplicate(duplicate.threshold_amount)

    new_alert = AlertDB(**alert_data.model_dump())
    db.add(new_alert)
    try:
        db.commit()
    except IntegrityError:
        # Another request added the same threshold between the check above and this commit
        db.rollback()
        raise_duplicate(alert_data.threshold_amount)
    db.refresh(new_alert)
    return ApiResponse(
        status="success",
        message="Alert created successfully",
        isError=False,
        data=Alert.model_validate(new_alert),
    )


def raise_duplicate(amount) -> None:
    raise HTTPException(
        status_code=409,
        detail=f"You already have an alert at {amount:,.2f}.",
    )
