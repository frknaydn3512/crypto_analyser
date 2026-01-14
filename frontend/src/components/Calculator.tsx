import { useState, useEffect } from 'react';

interface CalculatorProps {
    currentPrice?: number;
}

export default function Calculator({ currentPrice }: CalculatorProps) {
    const [entryPrice, setEntryPrice] = useState<string>("");
    const [exitPrice, setExitPrice] = useState<string>("");
    const [budget, setBudget] = useState<string>("1000");

    // Results
    const [amount, setAmount] = useState<number>(0); // Coin Amount
    const [plAmount, setPlAmount] = useState<number>(0);
    const [plPercent, setPlPercent] = useState<number>(0);

    // Auto-fill entry if currentPrice is provided and entry is empty
    useEffect(() => {
        if (currentPrice && !entryPrice) {
            setEntryPrice(currentPrice.toString());
        }
    }, [currentPrice]);

    useEffect(() => {
        const entry = parseFloat(entryPrice);
        const exit = parseFloat(exitPrice);
        const budgetVal = parseFloat(budget);

        if (!isNaN(entry) && !isNaN(exit) && !isNaN(budgetVal) && entry > 0) {
            const coinCount = budgetVal / entry;
            const totalExitValue = coinCount * exit;
            const profit = totalExitValue - budgetVal;
            const percent = ((exit - entry) / entry) * 100;

            setAmount(coinCount);
            setPlAmount(profit);
            setPlPercent(percent);
        } else {
            setAmount(0);
            setPlAmount(0);
            setPlPercent(0);
        }
    }, [entryPrice, exitPrice, budget]);

    return (
        <div style={{ padding: '20px', color: '#DDD', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ marginTop: 0 }}>🧮 Kar / Zarar Hesaplayıcı</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>

                {/* INPUT: Bütçe */}
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Bütçe ($)</label>
                    <input
                        type="number"
                        value={budget}
                        onChange={e => setBudget(e.target.value)}
                        style={inputStyle}
                    />
                </div>

                {/* INPUT: Giriş Fiyatı */}
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Giriş Fiyatı ($)</label>
                    <div style={{ display: 'flex', gap: '5px' }}>
                        <input
                            type="number"
                            value={entryPrice}
                            onChange={e => setEntryPrice(e.target.value)}
                            style={inputStyle}
                        />
                        {currentPrice && (
                            <button
                                onClick={() => setEntryPrice(currentPrice.toString())}
                                style={miniBtnStyle}
                                title="Şu anki fiyatı al"
                            >
                                📍
                            </button>
                        )}
                    </div>
                </div>

                {/* INPUT: Hedef Fiyat */}
                <div style={inputGroupStyle}>
                    <label style={labelStyle}>Hedef / Çıkış ($)</label>
                    <input
                        type="number"
                        value={exitPrice}
                        onChange={e => setExitPrice(e.target.value)}
                        style={inputStyle}
                    />
                </div>

            </div>

            <div style={{ height: '1px', backgroundColor: '#333', margin: '10px 0' }} />

            {/* SONUÇLAR */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', textAlign: 'center' }}>
                <ResultBox label="Pozisyon Büyüklüğü" value={`${amount.toFixed(4)} adet`} color="#FFF" />
                <ResultBox label="Kar / Zarar (%)" value={`%${plPercent.toFixed(2)}`} color={plPercent >= 0 ? '#4CAF50' : '#FF5252'} />
                <ResultBox label="Net Kazanç ($)" value={`$${plAmount.toFixed(2)}`} color={plPercent >= 0 ? '#4CAF50' : '#FF5252'} />
            </div>

        </div>
    );
}

// Sub-components & Styles
const ResultBox = ({ label, value, color }: { label: string, value: string, color: string }) => (
    <div style={{ backgroundColor: '#222', padding: '15px', borderRadius: '15px', border: '1px solid #333' }}>
        <div style={{ fontSize: '0.8rem', color: '#888', marginBottom: '5px' }}>{label}</div>
        <div style={{ fontSize: '1.2rem', fontWeight: 'bold', color: color }}>{value}</div>
    </div>
);

const inputGroupStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '5px'
};

const labelStyle = {
    fontSize: '0.85rem',
    color: '#AAA',
    marginLeft: '5px'
};

const inputStyle = {
    backgroundColor: '#111',
    border: '1px solid #333',
    color: 'white',
    padding: '10px',
    borderRadius: '10px',
    fontSize: '1rem',
    width: '100%',
    boxSizing: 'border-box' as const
};

const miniBtnStyle = {
    backgroundColor: '#333',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    padding: '0 10px'
};
