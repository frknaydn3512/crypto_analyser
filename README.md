# 🚀 Hybrid Crypto Analyzer (AI + RAG)

Bu proje, **CoinGecko API** ve **Ollama (Yerel Yapay Zeka)** kullanarak kripto paraları analiz eden gelişmiş bir hibrit sistemdir.

## 🌟 Özellikler

*   **RAG (Retrieval-Augmented Generation):** Kendi bilgi portföyünüzü yapay zekaya öğretin.
*   **Ollama Entegrasyonu:** Tamamen yerel (ücretsiz ve gizli) LLM kullanımı.
*   **Teknik Analiz:** RSI, MACD ve Hareketli Ortalamalar (SMA).
*   **Dockerize Edilmiş:** Tek komutla tüm sistemi ayağa kaldırın.
*   **Modern Arayüz:** React ve Vite ile hızlı frontend.

## 🛠️ Kurulum Gereksinimleri

Başlamadan önce bilgisayarınızda şunların kurulu olduğundan emin olun:
1.  **Docker Desktop** (Çalışır durumda olmalı)
2.  **Ollama** ([İndir](https://ollama.com/))

## 🚀 Hızlı Başlangıç

### 1. Projeyi Bilgisayarınıza İndirin
```bash
git clone https://github.com/kullaniciadi/crypto-analyser.git
cd crypto-analyser
```

### 2. Yapay Zeka Modelini İndirin (Sadece 1 kere)
Terminali açın ve şu komutu çalıştırın (Arka planda çalışması için uygulamayı açık bırakın):
```bash
ollama pull mistral
```

### 3. Çevresel Değişkenleri Ayarlayın
Örnek dosyayı kopyalayıp kendi anahtarlarınızı girin:
```bash
# Windows (PowerShell) için:
copy .env.example .env
```
`.env` dosyasını açıp **COINGECKO_API_KEY** kısmını doldurun.

### 4. Başlatın! 🏁
```bash
docker-compose up --build
```
*İlk çalıştırma biraz zaman alabilir.(Ollama'nın mistral paketi 4GB+ indiriliyor)*

## 🌐 Kullanım

*   **Frontend:** [http://localhost:3000](http://localhost:3000)
*   **Backend API:** [http://localhost:8000/docs](http://localhost:8000/docs)

## 📁 Proje Yapısı

*   `services/` -> Yapay zeka, veri çekme ve haritalama servisleri.
*   `frontend/` -> React tabanlı kullanıcı arayüzü.
*   `data/` -> RAG sistemi için bilgi tabanı.

---
**Not:** Bu proje yatırım tavsiyesi vermez, sadece teknik verileri analiz eder.
