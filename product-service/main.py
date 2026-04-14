from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from database import products_collection
from models import ProductCreate, ProductResponse
from fastapi.middleware.cors import CORSMiddleware
from bson import ObjectId

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(title="Product Service", lifespan=lifespan)

@app.get("/products")
async def get_products():
    products = await products_collection.find().to_list(100)
    for p in products:
        p["id"] = str(p["_id"])
        del p["_id"]
    return {"products": products}

@app.get("/products/{id}")
async def get_product_by_id(id: str):
    product = await products_collection.find_one({"_id": ObjectId(id)})
    if not product:
        raise HTTPException(404, "Product not found")
    product["id"] = str(product["_id"])
    del product["_id"]
    return product

@app.post("/products")
async def create_product(product: ProductCreate):
    result = await products_collection.insert_one(product.model_dump())
    return {"id": str(result.inserted_id), "message": "Product Created!"}

@app.put("/products/{id}/stock")
async def update_product(id: str, stock: int):
    await products_collection.update_one(
    {"_id": ObjectId(id)},
    {"$set": {"stock": stock}}  
    )
    return {"message": "Stock Updated!"}