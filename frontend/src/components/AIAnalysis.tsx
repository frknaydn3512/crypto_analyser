import { useState } from 'react';
import axios from 'axios';

interface AIAnalysisProps {
    symbol: string;
}

export default function AIAnalysis({ symbol }: AIAnalysisProps) {
    const [analysis, setAnalysis] = useState<string>("");
    const [loading, setLoading] = useState(false);

    const handleAnalyze = async () => {
        setLoading(true);
        setAnalysis("");
        try {
            // 4 Saatlik grafik her zaman iyidir dedik
            const res = await axios.get(`http://localhost:8000/analyze?symbol=${symbol}`);
            setAnalysis(res.data.analysis);
        } catch (err) {
            console.error(err);
            setAnalysis("Analiz sırasında bir hata oluştu veya backend bağlantısı koptu.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: '30px', color: '#DDD', display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', overflowY: 'auto' }}>

            <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                <h2 style={{ fontSize: '2rem', margin: '0 0 10px 0' }}>🤖 AI Kripto Analisti</h2>
                <p style={{ color: '#888' }}>
                    {symbol} için yapay zeka destekli teknik analiz raporu oluştur.
                </p>
            </div>

            {!analysis && !loading && (
                <button
                    onClick={handleAnalyze}
                    style={analyzeBtnStyle}
                >
                    ✨ {symbol} Analizini Başlat
                </button>
            )}

            {loading && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px' }}>
                    <div className="loader" style={loaderStyle}></div>
                    <div style={{ color: '#FBC02D', fontSize: '1.1rem' }}>Piyasa verileri taranıyor ve analiz ediliyor...</div>
                </div>
            )}

            {analysis && (
                <div style={resultBoxStyle}>
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                        {analysis}
                    </div>
                    <button
                        onClick={handleAnalyze}
                        style={{ ...analyzeBtnStyle, marginTop: '20px', padding: '10px 20px', fontSize: '0.9rem' }}
                    >
                        🔄 Yeniden Analiz Et
                    </button>
                </div>
            )}

        </div>
    );
}

// STYLES
const analyzeBtnStyle = {
    background: 'linear-gradient(45deg, #2962FF, #2979FF)',
    border: 'none',
    padding: '15px 40px',
    color: 'white',
    fontSize: '1.2rem',
    fontWeight: 'bold',
    borderRadius: '50px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(41, 98, 255, 0.4)',
    transition: 'transform 0.2s',
};

const resultBoxStyle = {
    backgroundColor: '#222',
    padding: '30px',
    borderRadius: '20px',
    border: '1px solid #333',
    maxWidth: '800px',
    width: '100%',
    boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
};

const loaderStyle = {
    border: '4px solid #333',
    borderTop: '4px solid #2962FF',
    borderRadius: '50%',
    width: '40px',
    height: '40px',
    animation: 'spin 1s linear infinite'
} as any; // 'spin' animasyonunu index.css'e eklemek gerekebilir ama şimdilik döner gibi dursun
