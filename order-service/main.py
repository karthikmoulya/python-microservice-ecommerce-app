from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from database import orders_collection
from models import OrderCreate, OrderResponse
from datetime import datetime
import httpx
import os
from dotenv import load_dotenv

load_dotenv()

PRODUCT_SERVICE_URL = os.getenv("PRODUCT_SERVICE_URL")
AUTH_SERVICE_URL = os.getenv("AUTH_SERVICE_URL")

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(title="Order Service", lifespan=lifespan)

@app.get("/orders/{user_id}")
async def get_orders(user_id: str):
    orders = await orders_collection.find({"user_id": user_id}).to_list(100)
    for o in orders:
        o["id"] = str(o["_id"])
        del o["_id"]
    return {"orders": orders}

@app.post("/orders")
async def create_order(order: OrderCreate):
    total_price = 0

    async with httpx.AsyncClient() as client:
        for item in order.items:

            # Step 1 - ask Product Service if product exists
            res = await client.get(f"{PRODUCT_SERVICE_URL}/products/{item.product_id}")
            if res.status_code != 200:
                raise HTTPException(404, f"Product {item.product_id} not found")
            
            product = res.json()

            # Step 2 - check if enough stock
            if product["stock"] < item.quantity:
                raise HTTPException(400, f"Not enough stock for {product['name']}")
            
            # Step 3 - calculate total price
            total_price += product["price"] * item.quantity

            # Step 4 - reduce stock in Product service
            await client.put(
                f"{PRODUCT_SERVICE_URL}/products/{item.product_id}/stock",
                params={"stock": product["stock"] - item.quantity}
            )

        # Step 5 - save order to MongoDB
        doc = {
                "user_id": order.user_id,
                "items": [item.model_dump() for item in order.items],
                "total_price":  round(total_price, 2),
                "status": "confirmed",
                "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
            }    
        result = await orders_collection.insert_one(doc)
        return {"id": str(result.inserted_id), "total_price": total_price, "status": "confirmed"}   

           

