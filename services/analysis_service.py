import pandas as pd
import pandas_ta as ta
import logging
import os 
from services.rag_service import analyze_with_rag

logger = logging.getLogger("uvicorn")

def calculate_indicators(ohlc_data: list):
    """
    Ham OHLC verisinden teknik indikatörleri hesaplar.
    """
    try:
        if not ohlc_data:
            return None

        df = pd.DataFrame(ohlc_data)

        df['close'] = df['close'].astype(float)

        # 1. RSI (14)
        df['RSI'] = ta.rsi(df['close'], length=14)

        # 2. MACD
        macd = ta.macd(df['close'])
        df = pd.concat([df, macd], axis=1)

        # 3. SMA (Hareketli Ortalamalar)
        df['SMA_50'] = ta.sma(df['close'], length=50)
        df['SMA_200'] = ta.sma(df['close'], length=200)

        latest = df.iloc[-1]
        
        return {
            "rsi": round(latest['RSI'], 2) if pd.notna(latest['RSI']) else 0,
            "close_price": latest['close'],
            "sma_50": round(latest['SMA_50'], 2) if pd.notna(latest['SMA_50']) else 0,
            "mac_d": round(latest['MACD_12_26_9'], 4) if 'MACD_12_26_9' in latest else 0 
        }
    except Exception as e:
        logger.error(f"Indicator Calculation Error: {e}")
        return None

async def analyze_with_ai(symbol: str, indicators: dict):
    """
    Artık Local LLM (Ollama) + RAG kullanıyor.
    """
    if not indicators:
        return "Veri hesaplanamadı."

    try:
        return analyze_with_rag(symbol, indicators)

    except Exception as e:
        logger.error(f"RAG Error: {e}")
        return f"Analiz hatası: {str(e)}"
