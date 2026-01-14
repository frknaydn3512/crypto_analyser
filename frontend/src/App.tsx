import { useEffect, useRef, useState } from 'react';
import { createChart, ColorType, CandlestickSeries } from 'lightweight-charts';
import type { IChartApi } from 'lightweight-charts';
import axios from 'axios';

import CoinSidebar from './components/CoinSidebar';
import AIAnalysis from './components/AIAnalysis';
import Calculator from './components/Calculator';

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
}

function App() {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<IChartApi | null>(null);
  const seriesRef = useRef<any>(null);

  const [coins, setCoins] = useState<Coin[]>([]);
  const [symbol, setSymbol] = useState("BTCUSDT");
  const [tf, setTf] = useState("1h");
  const [activeTab, setActiveTab] = useState<'chart' | 'ai' | 'calc'>('chart');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    axios.get(`${API_URL}/coins`)
      .then(res => setCoins(res.data))
      .catch(err => console.error("Coin listesi çekilemedi:", err));
  }, []);

  useEffect(() => {
    if (activeTab !== 'chart' || !chartContainerRef.current) return;

    chartContainerRef.current.innerHTML = "";
    const width = chartContainerRef.current.clientWidth > 0 ? chartContainerRef.current.clientWidth : 800;

    let chart: IChartApi;
    let candlestickSeries: any;

    try {
      chart = createChart(chartContainerRef.current, {
        layout: { background: { type: ColorType.Solid, color: '#1E1E1E' }, textColor: '#DDD' },
        grid: { vertLines: { color: '#2B2B43' }, horzLines: { color: '#2B2B43' }, },
        width: width,
        height: chartContainerRef.current.clientHeight,
      });

      candlestickSeries = chart.addSeries(CandlestickSeries, {
        upColor: '#26a69a', downColor: '#ef5350', borderVisible: false, wickUpColor: '#26a69a', wickDownColor: '#ef5350',
      });

      seriesRef.current = candlestickSeries;

      chartRef.current = chart;
    } catch (e: any) {
      setError(`Grafik hatası: ${e.message}`);
      return;
    }

    const handleResize = () => {
      if (chartContainerRef.current && chart) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    let isCancelled = false;

    const fetchData = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await axios.get(`${API_URL}/ohlc`, { params: { symbol, tf } });
        if (isCancelled) return;

        if (response.data && response.data.length > 0) {
          candlestickSeries.setData(response.data);
          chart.timeScale().fitContent();
        } else {
          setError("Veri boş geldi.");
        }
      } catch (err: any) {
        if (!isCancelled) {
          console.error(err);
          setError(`Veri çekilemedi: ${err.message}`);
        }
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      isCancelled = true;
      window.removeEventListener('resize', handleResize);
      if (chart) {
        chart.remove();
        chartRef.current = null;
      }
    };
  }, [tf, symbol, activeTab]);

  return (
    <div style={{ display: 'flex', height: '100vh', backgroundColor: '#000', color: 'white', gap: '20px', padding: '20px', boxSizing: 'border-box' }}>

      {/* SOL SIDEBAR */}
      <CoinSidebar coins={coins} onSelect={setSymbol} selectedSymbol={symbol} />

      {/* SAĞ ANA İÇERİK - KART GÖRÜNÜMÜ */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#161616',
        borderRadius: '20px',
        border: '1px solid #333',
        boxShadow: '0px 4px 20px rgba(0,0,0,0.5)',
        overflow: 'hidden'
      }}>

        {/* HEADER / NAV */}
        <div style={{ padding: '15px 25px', borderBottom: '1px solid #252525', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>

          <div style={{ display: 'flex', alignItems: 'center', gap: '25px' }}>
            <h1 style={{ margin: 0, fontSize: '1.8rem', fontWeight: 'bold', letterSpacing: '-1px' }}>{symbol}</h1>

            {/* TAB BUTONLARI (Pill Shape) */}
            <div style={{ display: 'flex', gap: '8px', backgroundColor: '#222', padding: '4px', borderRadius: '30px' }}>
              <button onClick={() => setActiveTab('chart')} style={activeTab === 'chart' ? activePillStyle : pillStyle}>📊 Grafik</button>
              <button onClick={() => setActiveTab('ai')} style={activeTab === 'ai' ? activePillStyle : pillStyle}>🤖 AI Analiz</button>
              <button onClick={() => setActiveTab('calc')} style={activeTab === 'calc' ? activePillStyle : pillStyle}>🧮 Hesapla</button>
            </div>
          </div>

          {/* SADECE GRAFİKTE GÖZÜKEN KONTROLLER */}
          {activeTab === 'chart' && (
            <div style={{ display: 'flex', gap: '5px' }}>
              {['15m', '1h', '4h', '1d', '1w', '1M'].map((t) => (
                <button key={t} onClick={() => setTf(t)} style={tf === t ? activeTimeStyle : timeStyle}>{t}</button>
              ))}
            </div>
          )}
        </div>

        {/* İÇERİK ALANI */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>

          {activeTab === 'chart' && (
            <>
              {loading && <div style={{ position: 'absolute', top: 20, left: 20, color: '#FBC02D', zIndex: 10, fontWeight: 'bold' }}>Yükleniyor...</div>}
              {error && <div style={{ position: 'absolute', top: 20, left: 20, color: '#FF5252', zIndex: 10 }}>{error}</div>}
              <div ref={chartContainerRef} style={{ width: '100%', height: '100%' }} />
              <div style={{ position: 'absolute', bottom: 10, left: 20, fontSize: '11px', color: '#666', zIndex: 10 }}>
                {['1w', '1M'].includes(tf) ? "🐢 CoinGecko Data (Long Term)" : "⚡ Binance Data (Real-Time)"}
              </div>
            </>
          )}


          {activeTab === 'ai' && <AIAnalysis symbol={symbol} />}
          {activeTab === 'calc' && (
            <Calculator
              currentPrice={
                seriesRef.current
                  ? (seriesRef.current.data().slice(-1)[0] as any)?.close
                  : undefined
              }
            />
          )}

        </div>
      </div>
    </div>
  );
}

const pillStyle = {
  backgroundColor: 'transparent',
  color: '#888',
  border: 'none',
  padding: '8px 16px',
  cursor: 'pointer',
  borderRadius: '20px',
  fontSize: '0.9rem',
  fontWeight: 500 as any,
  transition: 'all 0.2s'
};

const activePillStyle = {
  ...pillStyle,
  backgroundColor: '#333',
  color: 'white',
  boxShadow: '0 2px 5px rgba(0,0,0,0.2)'
};

const timeStyle = {
  backgroundColor: '#222',
  color: '#aaa',
  border: '1px solid #333',
  padding: '6px 12px',
  cursor: 'pointer',
  borderRadius: '8px',
  fontSize: '0.8rem'
};

const activeTimeStyle = {
  ...timeStyle,
  backgroundColor: '#2962FF',
  color: 'white',
  border: '1px solid #2962FF'
};

export default App;