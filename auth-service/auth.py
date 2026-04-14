import bcrypt
from jose import JWTError, jwt
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES"))

# pwd hashing
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode(), salt).decode()

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode(), hashed.encode())

def create_token(data: dict) -> str:
    payload = data.copy()
    expire = datetime.now() + timedelta(minutes=EXPIRE_MINUTES)
    payload["exp"]  = expire
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=ALGORITHM)


if __name__ == "__main__":
    hashed = hash_password("hello123")
    print(hashed)                                    # $2b$12$...
    print(verify_password("hello123", hashed))       # True
    print(verify_password("wrongpass", hashed))      # False

    token = create_token({"user_id": "123", "email": "test@test.com"})
    print(token)                                     # eyJ...
    print(decode_token(token))                       # {'user_id': '123', ...}
