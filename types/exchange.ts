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
  assets: AssetBalance[];
  error?: string;
}

export interface BalanceResponse {
  totalBalance: number;
  exchanges: ExchangeBalance[];
  lastUpdated: string;
}

