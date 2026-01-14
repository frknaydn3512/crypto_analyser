import { useState } from 'react';

interface Coin {
    id: string;
    symbol: string;
    name: string;
    image: string;
}

interface CoinSidebarProps {
    coins: Coin[];
    onSelect: (symbol: string) => void;
    selectedSymbol: string;
}

export default function CoinSidebar({ coins, onSelect, selectedSymbol }: CoinSidebarProps) {
    const [search, setSearch] = useState("");

    const filteredCoins = coins.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.symbol.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{
            width: '280px', // Biraz genişlettim
            backgroundColor: '#161616',
            border: '1px solid #333',
            borderRadius: '20px', // Yuvarlatılmış Köşeler
            display: 'flex',
            flexDirection: 'column',
            height: '100%', // Parent'ın yüksekliğine uyacak
            overflow: 'hidden',
            boxShadow: '4px 0px 15px rgba(0,0,0,0.5)' // Hafif gölge
        }}>
            <div style={{ padding: '20px', borderBottom: '1px solid #333' }}>
                <h2 style={{ margin: 0, fontSize: '1.2rem', color: '#fff' }}>Kripto Listesi</h2>
                <input
                    type="text"
                    placeholder="Ara..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    style={{
                        width: '100%',
                        padding: '8px',
                        marginTop: '10px',
                        borderRadius: '4px',
                        border: '1px solid #444',
                        backgroundColor: '#242424',
                        color: '#fff'
                    }}
                />
            </div>

            <div style={{ flex: 1, overflowY: 'auto' }}>
                {filteredCoins.map(coin => (
                    <div
                        key={coin.id}
                        onClick={() => onSelect(coin.symbol + "USDT")} // Otomatik USDT ekliyoruz
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            padding: '10px 20px',
                            cursor: 'pointer',
                            backgroundColor: selectedSymbol === coin.symbol + "USDT" ? '#2962FF' : 'transparent',
                            borderBottom: '1px solid #242424'
                        }}
                    >
                        <img src={coin.image} alt={coin.name} style={{ width: '24px', height: '24px', marginRight: '10px', borderRadius: '50%' }} />
                        <div>
                            <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: '#fff' }}>{coin.symbol}</div>
                            <div style={{ fontSize: '0.75rem', color: '#aaa' }}>{coin.name}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
