from pydantic import BaseModel

class OrderItem(BaseModel):
    product_id : str
    quantity: int

class OrderCreate(BaseModel):
    user_id: str
    items: list[OrderItem]

class OrderResponse(BaseModel):
    id: str
    user_id: str
    items: list[OrderItem]
    total_price: float
    status: str
    created_at: str
