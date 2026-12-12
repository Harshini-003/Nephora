FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN --mount=type=cache,target=/root/.cache/pip pip install --timeout 180 --retries 8 -r requirements.txt
COPY *.py *.json ./
RUN chown 10001 /app
USER 10001
