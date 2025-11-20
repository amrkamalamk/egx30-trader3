import { GoogleGenAI } from "@google/genai";
import { AnalysisResultData, WatchlistItem, GroundingMetadata } from "../types";

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found. Please ensure process.env.API_KEY is set.");
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeChartImage = async (base64Image: string): Promise<AnalysisResultData> => {
  const ai = getAiClient();
  
  // Using gemini-2.5-flash for multimodal capabilities
  const modelId = 'gemini-2.5-flash'; 
  
  const prompt = `
    You are an expert technical analyst specializing in day trading on the EGX30.
    Analyze the provided candlestick chart screenshot. 
    
    Please provide a structured analysis covering:
    1. Current Trend (Bullish/Bearish/Sideways)
    2. Key Support and Resistance Levels
    3. Candlestick Patterns identified (e.g., Doji, Hammer, Engulfing)
    4. Volume analysis if visible
    
    VERDICT:
    Provide a clear signal: BUY, SELL, or WAIT.
    
    Recommended Trade Setup:
    - Entry Price
    - Stop Loss
    - Take Profit Targets (TP1, TP2)
    - Risk/Reward Ratio estimate.
    
    Keep the tone professional and direct.
  `;

  try {
    // Clean the base64 string if it has the prefix
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/png', // Assuming PNG/JPEG, API handles common types
              data: cleanBase64,
            },
          },
          { text: prompt },
        ],
      },
      config: {
        // Adding thinking budget for better reasoning on chart patterns if needed, 
        // but usually standard flash is fast enough. Let's stick to standard for speed.
        temperature: 0.4, // Lower temperature for more analytical results
      }
    });

    return {
      text: response.text || "No analysis generated.",
      timestamp: Date.now(),
      sentimentScore: calculatePseudoSentiment(response.text || "")
    };
  } catch (error: any) {
    console.error("Error analyzing image:", error);
    throw new Error(error.message || "Failed to analyze image");
  }
};

export const analyzeStockSymbol = async (symbol: string, includeHistory: boolean = false): Promise<AnalysisResultData> => {
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';

  let prompt = `
    I need a real-time intraday trading analysis for "${symbol}" on the EGX30 (Egyptian Exchange) for today.
    
    Use Google Search to find the latest price action, volume, and news from today.
    
    Based on the gathered data:
    1. What is the current intraday trend?
    2. Are there any breaking news affecting this stock?
    3. Provide a technical analysis summary based on available data points.
  `;

  if (includeHistory) {
    prompt += `
    4. **Historical Data**: Please search for and present a table of the last 5 trading days (Date, Open, High, Low, Close, Volume). Format this as a Markdown table.
    `;
  }

  prompt += `
    VERDICT:
    BUY, SELL, or WAIT for a day trade.
    Include suggested Entry, Stop Loss, and Take Profit levels if the data supports a trade.
  `;

  const tools = [{ googleSearch: {} }];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: tools,
        temperature: 0.3,
      },
    });

    return {
      text: response.text || "No analysis generated.",
      // Cast to any to avoid strict type mismatch between SDK and local interface
      groundingMetadata: response.candidates?.[0]?.groundingMetadata as any,
      timestamp: Date.now(),
      sentimentScore: calculatePseudoSentiment(response.text || "")
    };
  } catch (error: any) {
    console.error("Error analyzing symbol:", error);
    throw new Error(error.message || "Failed to analyze symbol");
  }
};

export const scanMarket = async (): Promise<AnalysisResultData> => {
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';

  const prompt = `
    Act as a day trading scanner for the Egyptian Exchange (EGX30).
    Use Google Search to find the top performing and most active stocks on the EGX30 TODAY.
    
    Identify 3 potential stock picks for day trading right now.
    For each pick provide:
    - Ticker Symbol
    - Current Price (approx)
    - Why it's a good pick (Volume, News, Technical Breakout)
    - Signal: BUY or SELL
    - Recommended Entry and Stop Loss.
    
    Format the output clearly.
  `;

  const tools = [{ googleSearch: {} }];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: tools,
        temperature: 0.3,
      },
    });

    return {
      text: response.text || "No market data found.",
      groundingMetadata: response.candidates?.[0]?.groundingMetadata as any,
      timestamp: Date.now(),
      sentimentScore: 50 // Neutral for market scan usually
    };
  } catch (error: any) {
    console.error("Error scanning market:", error);
    throw new Error(error.message || "Failed to scan market");
  }
};

export const suggestScalpingStocks = async (): Promise<AnalysisResultData> => {
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';

  const prompt = `
    Act as a professional day trading strategist for the Egyptian Exchange (EGX30).
    
    TASK: Identify stocks suitable for SCALPING today with a target of netting 1% profit per trade.
    
    STEPS:
    1. Search for the top 5 most active or volatile stocks on the EGX30 *today*.
    2. For these stocks, search for and analyze the price action (Open vs Close) over the **last 5 trading days**. Look for consistent daily ranges that allow for a 1% move.
    3. Select the best 3 candidates that show high probability for a quick scalping trade today.
    
    OUTPUT format for each stock:
    *   **SYMBOL**: [Ticker]
    *   **5-Day Analysis**: Brief summary of the open/close volatility over the last week.
    *   **Strategy**: Why this is good for scalping today.
    *   **Scalp Setup**:
        *   Entry Zone: [Price]
        *   Target (+1%): [Price]
        *   Stop Loss: [Price]

    Ensure the data is real-time or as recent as possible from search results.
  `;

  const tools = [{ googleSearch: {} }];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: tools,
        temperature: 0.4, 
      },
    });

    return {
      text: response.text || "No scalping suggestions found.",
      groundingMetadata: response.candidates?.[0]?.groundingMetadata as any,
      timestamp: Date.now(),
      sentimentScore: 75 // Generally opportunistic
    };
  } catch (error: any) {
    console.error("Error suggesting scalps:", error);
    throw new Error(error.message || "Failed to generate suggestions");
  }
};

export const updateWatchlistPrices = async (symbols: string[]): Promise<WatchlistItem[]> => {
  if (symbols.length === 0) return [];
  
  const ai = getAiClient();
  const modelId = 'gemini-2.5-flash';
  
  // We cannot use responseSchema with Google Search tool, so we ask for a specific text format and parse it.
  const prompt = `
    Find the latest market price and today's percentage change for these EGX30 (Egyptian Exchange) stocks: ${symbols.join(', ')}.
    
    Output the data in this exact text format, one line per stock:
    SYMBOL | PRICE | CHANGE
    
    Example:
    COMI | 52.00 | +1.5%
    ESRS | 24.10 | -0.2%
    
    If a stock is not found, output: SYMBOL | N/A | N/A
    Do not add any other text or markdown.
  `;

  const tools = [{ googleSearch: {} }];

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        tools: tools,
        temperature: 0.1,
      },
    });

    const lines = (response.text || "").split('\n');
    const updates: WatchlistItem[] = [];

    lines.forEach(line => {
      const parts = line.split('|').map(s => s.trim());
      if (parts.length >= 3) {
        // Basic validation to ensure it looks like our format
        if (parts[0] !== 'SYMBOL' && parts[0].length > 0) {
           updates.push({
             symbol: parts[0],
             price: parts[1],
             change: parts[2],
             lastUpdated: Date.now()
           });
        }
      }
    });

    // Map back to original symbols to ensure we have an entry for everything requested
    return symbols.map(sym => {
      const found = updates.find(u => u.symbol.toUpperCase() === sym.toUpperCase());
      return found || { symbol: sym, price: "N/A", change: "N/A", lastUpdated: Date.now() };
    });

  } catch (error: any) {
    console.error("Error updating watchlist:", error);
    // Return N/A for all on error
    return symbols.map(sym => ({ symbol: sym, price: "N/A", change: "N/A", lastUpdated: Date.now() }));
  }
};

// Helper to guess sentiment for the gauge visualization
const calculatePseudoSentiment = (text: string): number => {
  const lower = text.toLowerCase();
  let score = 50;
  if (lower.includes('buy') || lower.includes('bullish')) score += 25;
  if (lower.includes('strong buy')) score += 15;
  if (lower.includes('sell') || lower.includes('bearish')) score -= 25;
  if (lower.includes('strong sell')) score -= 15;
  if (lower.includes('positive')) score += 10;
  if (lower.includes('negative')) score -= 10;
  return Math.max(0, Math.min(100, score));
};