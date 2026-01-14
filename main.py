from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import os

load_dotenv()
from services import (
    update_top_100_mapping, 
    get_coingecko_id, 
    get_all_coins, 
    get_hybrid_ohlc
)

@asynccontextmanager
async def lifespan(app: FastAPI):
    update_top_100_mapping()
    yield

app = FastAPI(title="Hybrid Crypto Analyzer", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "Sistem Ayakta! 🚀"}

@app.get("/coins")
def get_coins():
    return get_all_coins()

@app.get("/check-symbol")
def check_symbol(symbol: str):
    cg_id = get_coingecko_id(symbol)
    return {"symbol": symbol, "cg_id": cg_id}

@app.get("/ohlc")
def get_ohlc_data(symbol: str, tf: str):
    """
    symbol: BTCUSDT
    tf: 1h, 4h, 1d, 1w, 1M
    """
    cg_id = get_coingecko_id(symbol)

    data = get_hybrid_ohlc(symbol, cg_id, tf)
    
    if not data:
        raise HTTPException(status_code=404, detail="Veri bulunamadı veya kaynak hatası.")
        
    return data
        
from services import calculate_indicators, analyze_with_ai

@app.get("/analyze")
async def analyze_symbol(symbol: str):

    cg_id = get_coingecko_id(symbol)
    ohlc_data = get_hybrid_ohlc(symbol, cg_id, "4h")
    
    if not ohlc_data:
         raise HTTPException(status_code=404, detail="Veri bulunamadı.")

    indicators = calculate_indicators(ohlc_data)
    
    ai_response = await analyze_with_ai(symbol, indicators)
    
    return {"analysis": ai_response}