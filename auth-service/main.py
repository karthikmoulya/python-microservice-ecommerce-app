from fastapi import FastAPI, HTTPException
from contextlib import asynccontextmanager
from database import users_collection
from models import UserRegister, UserLogin, TokenResponse
from auth import hash_password, verify_password, create_token, decode_token
from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    yield

app = FastAPI(title="Auth Service", lifespan=lifespan)

@app.post("/auth/register")
async def register(user: UserRegister):
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="User already Exits")
    
    hashed_password = hash_password(user.password)
    new_user = {
        "username": user.username,
        "email": user.email,
        "password": hashed_password
    }
    await users_collection.insert_one(new_user)
    return {"message": "User registered successfully!"}

@app.post("/auth/login")
async def login(user: UserLogin):
    result = await users_collection.find_one({"email": user.email})
    if not result:
        raise HTTPException(status_code=400, detail="Invalid Crdentials")
    if not verify_password(user.password, result["password"]):
         raise HTTPException(status_code=400, detail="Invalid Crdentials")
    token = create_token({"user_id":str(result["_id"]), "email": user.email})
    return TokenResponse(access_token=token, token_type="bearer")

@app.get("/auth/verify")
async def verify(token: str):
    payload = decode_token(token)
    if not payload:
        raise HTTPException(status_code=400, detail="Invalid token")
    return payload
    







