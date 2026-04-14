from fastapi import FastAPI, Header
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi import Security
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
from auth import decode_token
import httpx
import os
from dotenv import load_dotenv
from pydantic import BaseModel


load_dotenv()

AUTH_SERVICE    = os.getenv("AUTH_SERVICE_URL")
PRODUCT_SERVICE = os.getenv("PRODUCT_SERVICE_URL")
ORDER_SERVICE   = os.getenv("ORDER_SERVICE_URL")

# add these models at the top
class RegisterRequest(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class OrderRequest(BaseModel):
    items: list

class ProductRequest(BaseModel):
    name: str
    description: str
    price: float
    stock: int

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(title="API Gateway", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

@app.post("/api/auth/register")
async def register(body: RegisterRequest):
    async with httpx.AsyncClient() as client:
        res = await client.post(f"{AUTH_SERVICE}/auth/register", json=body.model_dump())
        return JSONResponse(content=res.json(), status_code=res.status_code)
    
@app.post("/api/auth/login")
async def login(body: LoginRequest):
    async with httpx.AsyncClient() as client:
        res = await client.post(f"{AUTH_SERVICE}/auth/login", json=body.model_dump())
        return JSONResponse(content=res.json(), status_code=res.status_code)
    
@app.get("/api/products")
async def get_products(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    user = decode_token(token)
    
    async with httpx.AsyncClient() as client:
        res = await client.get(f"{PRODUCT_SERVICE}/products")
        return JSONResponse(content=res.json(), status_code=res.status_code)
    
@app.post("/api/products")
async def create_product(body: ProductRequest, credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    decode_token(token)                        # just verify, don't need user_id here
    async with httpx.AsyncClient() as client:
        res = await client.post(f"{PRODUCT_SERVICE}/products", json=body.model_dump())
        return JSONResponse(content=res.json(), status_code=res.status_code)
    
@app.get("/api/orders")
async def orders(credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    user = decode_token(token)
    user_id = user["user_id"]
    
    async with httpx.AsyncClient() as client:
        res = await client.get(f"{ORDER_SERVICE}/orders/{user_id}")
        return JSONResponse(content=res.json(), status_code=res.status_code)
    
@app.post("/api/orders")
async def create_order(body: OrderRequest, credentials: HTTPAuthorizationCredentials = Security(security)):
    token = credentials.credentials
    user = decode_token(token)
    user_id = user["user_id"]
    payload = {"user_id": user_id, "items": body.items}
    async with httpx.AsyncClient() as client:
        res = await client.post(f"{ORDER_SERVICE}/orders", json=payload)
        return JSONResponse(content=res.json(), status_code=res.status_code)

