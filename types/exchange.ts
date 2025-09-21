export interface Exchange {
    id: string;
    name: string;
    logo: string;
    activated: boolean;
}

export interface ExchangeType {
    id: string;
    name: string;
    logo: string;
}

export interface ConnectExchangeRequest {
    exchangeId: string;
    apiKey: string;
    apiSecret: string;
    password?: string;
}

export interface UserExchange {
    id: string;
    userId: string;
    apiKey: string;
    exchangeId: string;
    name: string;
    logo: string;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AssetBalance {
    symbol: string;
    free: number;
    used: number;
    total: number;
    usdValue: number;
}

export interface ExchangeBalance {
    exchangeId: string;
    exchangeName: string;
    totalBalance: number;
    error?: string;
}

export interface BalanceResponse {
    totalBalance: number;
    exchanges: ExchangeBalance[];
    lastUpdated: string;
}

export interface TickerData {
    id: string;
    symbol: string;
    currencyFull: string;
    currencyShort: string;
    price: string;
    percent: number;
    volume: number;
    icon: string;
    itemsCharts: Array<{
        name: string;
        price: number;
    }>;
}

export interface TickerResponse {
    tickers: TickerData[];
    lastUpdated: string;
}

export interface Position {
    id: string;
    symbol: string;
    side: "long" | "short";
    size: number;
    entryPrice: number;
    markPrice: number;
    pnl: number;
    pnlPercentage: number;
    margin: number;
    leverage: number;
    exchangeId: string;
    exchangeName: string;
    timestamp: string;
}

export interface PositionsResponse {
    positions: Position[];
    totalPnl: number;
    totalMargin: number;
    lastUpdated: string;
}
