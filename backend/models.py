from uuid import UUID

from pydantic import BaseModel, ConfigDict


class TransactionCreate(BaseModel):
    """Fields the client sends when creating a transaction (no id)."""
    type: str
    date: str
    description: str
    category: str
    payment_method: str
    amount: float
    repeat: str
    receipt: str
    notes: str


class Transactions(TransactionCreate):
    """A stored transaction, with a server-generated UUID."""
    model_config = ConfigDict(from_attributes=True)

    id: UUID
