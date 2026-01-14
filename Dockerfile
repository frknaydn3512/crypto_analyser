# 1. Base Image - Python 3.12 Slim (Hafif Sürüm)
FROM python:3.12-slim

# 2. Ortam Değişkenleri
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

# 3. Çalışma dizini
WORKDIR /app

# 4. Sistem bağımlılıkları (Gerekirse buraya gcc vb. eklenebilir)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# 5. Gereksinimleri kopyala ve yükle
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 6. Uygulama kodunu kopyala
COPY . .

# 7. Portu dışarı aç
EXPOSE 8000

# 8. Başlatma komutu
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
