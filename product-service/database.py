from motor.motor_asyncio import AsyncIOMotorClient
from dotenv import load_dotenv
import os

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
DB_NAME = os.getenv("DB_NAME")

# Create the client
client = AsyncIOMotorClient(MONGODB_URL)

# get the database
db = client[DB_NAME]

# get products collection
products_collection = db['products']