FROM python:3.12-slim

WORKDIR /app

# install uv
RUN pip install uv

# copy dependecy files
COPY pyproject.toml .
COPY uv.lock* .

# install dependencies
RUN uv sync --frozen

# copy source code
COPY . .

# run the service (port will be set per service)
CMD ["uv", "run", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8002"]