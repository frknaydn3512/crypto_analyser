# services/data_service.py
import requests
import pandas as pd
from typing import List, Dict
import logging
import os

logger = logging.getLogger("uvicorn")

API_KEY = os.getenv("COINGECKO_API_KEY")

def fetch_binance_klines(symbol: str, interval: str, limit: int = 500) -> List[Dict]:

    url = "https://api.binance.com/api/v3/klines"
    params = {"symbol": symbol.upper(), "interval": interval, "limit": limit}
    try:
        response = requests.get(url, params=params, timeout=5)

        data = response.json()
        if isinstance(data, dict) and "code" in data: return []
        formatted_data = []
        for item in data:
            formatted_data.append({
                "time": int(item[0] / 1000),
                "open": float(item[1]),
                "high": float(item[2]),
                "low": float(item[3]),
                "close": float(item[4]),
            })
        return formatted_data
    except Exception: return []

def fetch_coingecko_ohlc(coin_id: str, days: str = "365", target_tf: str = "1W") -> List[Dict]:
    """
    CoinGecko'dan veriyi API Key ile çeker.
    """
    url = f"https://api.coingecko.com/api/v3/coins/{coin_id}/ohlc"

    headers = {
        "x-cg-demo-api-key": API_KEY
    }

    params = {"vs_currency": "usd", "days": days}

    try:

        response = requests.get(url, params=params, headers=headers, timeout=10)
        data = response.json()
        
        if isinstance(data, dict) and "status" in data:
             logger.error(f"CoinGecko API Hatası: {data}")
             return []
             
        if not isinstance(data, list):
            logger.error(f"Beklenmeyen veri formatı: {data}")
            return []

        df = pd.DataFrame(data, columns=["time", "open", "high", "low", "close"])
        df["date"] = pd.to_datetime(df["time"], unit="ms")
        df.set_index("date", inplace=True)

        resampled_df = df.resample(target_tf).agg({
            "open": "first",
            "high": "max",
            "low": "min",
            "close": "last"
        }).dropna()

        result = []
        for date, row in resampled_df.iterrows():
            result.append({
                "time": int(date.timestamp()),
                "open": row["open"],
                "high": row["high"],
                "low": row["low"],
                "close": row["close"]
            })
            
        return result

    except Exception as e:
        logger.error(f"CoinGecko fetch error: {e}")
        return []

def get_hybrid_ohlc(symbol: str, cg_id: str, tf: str):

    if tf in ["1m", "5m", "15m", "1h", "4h", "1d"]:
        return fetch_binance_klines(symbol, tf)
    elif tf in ["1w", "1M"]:
        pandas_rule = "W" if tf == "1w" else "ME"
        return fetch_coingecko_ohlc(cg_id, days="365", target_tf=pandas_rule)
    else:
        return []