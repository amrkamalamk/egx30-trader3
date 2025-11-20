
export enum AnalysisType {
  SCREENSHOT = 'SCREENSHOT',
  SYMBOL = 'SYMBOL',
  MARKET_SCAN = 'MARKET_SCAN'
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface GroundingMetadata {
  groundingChunks: GroundingChunk[];
}

export interface AnalysisResultData {
  text: string;
  groundingMetadata?: GroundingMetadata;
  sentimentScore?: number; // 0-100
  timestamp: number;
}

export enum TradeVerdict {
  BUY = 'BUY',
  SELL = 'SELL',
  HOLD = 'HOLD',
  NEUTRAL = 'NEUTRAL'
}

export interface WatchlistItem {
  symbol: string;
  price: string;
  change: string;
  lastUpdated: number;
}
