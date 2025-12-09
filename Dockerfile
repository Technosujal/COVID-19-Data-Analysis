FROM python:3.10-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000 5500

CMD ["python", "-m", "http.server", "5500", "--directory", "hello-world-app/src"]