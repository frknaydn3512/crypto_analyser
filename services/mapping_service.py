# services/mapping_service.py
import requests
import logging

logger = logging.getLogger("uvicorn")

import os

COIN_MAP = {}

API_KEY = os.getenv("COINGECKO_API_KEY")

def update_top_100_mapping():
    """
    CoinGecko Top 100 (API Key kullanarak).
    """
    url = "https://api.coingecko.com/api/v3/coins/markets"
    
    headers = {
        "x-cg-demo-api-key": API_KEY
    }
    
    params = {
        "vs_currency": "usd",
        "order": "market_cap_desc",
        "per_page": 20,
        "page": 1,
        "sparkline": "false"
    }

    try:
        logger.info("📡 CoinGecko'ya bağlanılıyor (API Key ile)...")
        response = requests.get(url, params=params, headers=headers, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            global COIN_MAP
            COIN_MAP = {} 
            
            for coin in data:
                symbol = coin['symbol'].lower()
                COIN_MAP[symbol] = {
                    "id": coin['id'],
                    "symbol": coin['symbol'].upper(),
                    "name": coin['name'],
                    "image": coin['image']
                }
            
            logger.info(f"✅ Harita Güncellendi: {len(COIN_MAP)} coin alındı.")
        else:
            logger.error(f"❌ Hata: {response.status_code} - {response.text}")

    except Exception as e:
        logger.error(f"❌ Kritik Hata: {e}")

def get_coingecko_id(symbol: str):
    clean_symbol = symbol.lower().replace("usdt", "").replace("busd", "")
    coin_data = COIN_MAP.get(clean_symbol)
    return coin_data['id'] if coin_data else None

def get_all_coins():
    """Frontend için tüm coin listesini döner"""
    return list(COIN_MAP.values())