# Adım 1: Build Aşaması (Node.js kullanarak React projesini derle)
FROM node:18-alpine as build

WORKDIR /app

# Önce sadece package.json'ı kopyalayıp yükleme yapıyoruz (Cache avantajı için)
COPY package*.json ./
RUN npm install

# Şimdi tüm kaynak kodları kopyalayıp build alıyoruz
COPY . .
RUN npm run build

# Adım 2: Serve Aşaması (Nginx kullanarak statik dosyaları sun)
# Web sunucuları için hafif ve hızlı olan Nginx tercih edilir.
FROM nginx:alpine

# Build aşamasında oluşan 'dist' klasörünü Nginx'in yayın klasörüne kopyala
COPY --from=build /app/dist /usr/share/nginx/html

# Nginx 80 portunda çalışır
EXPOSE 80

# Nginx'i başlat (Default komut zaten budur ama açıkça yazalım)
CMD ["nginx", "-g", "daemon off;"]
