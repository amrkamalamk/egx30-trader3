
import React, { useState, useEffect } from 'react';
import { Search, Loader2, TrendingUp, History, Plus, Star } from 'lucide-react';
import { analyzeStockSymbol, updateWatchlistPrices } from '../services/geminiService';
import AnalysisResult from './AnalysisResult';
import Watchlist from './Watchlist';
import { AnalysisResultData, WatchlistItem } from '../types';
import clsx from 'clsx';

const SymbolAnalyzer: React.FC = () => {
  const [symbol, setSymbol] = useState('');
  const [includeHistory, setIncludeHistory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Watchlist State
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>(() => {
    try {
      const saved = localStorage.getItem('egx30-watchlist');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [refreshingWatchlist, setRefreshingWatchlist] = useState(false);

  // Save watchlist to local storage whenever it changes
  useEffect(() => {
    localStorage.setItem('egx30-watchlist', JSON.stringify(watchlist));
  }, [watchlist]);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!symbol.trim()) return;
    
    setLoading(true);
    setError(null);
    setResult(null);
    
    try {
      const data = await analyzeStockSymbol(symbol, includeHistory);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const addToWatchlist = () => {
    if (!symbol.trim()) return;
    const upperSymbol = symbol.toUpperCase();
    if (watchlist.some(item => item.symbol === upperSymbol)) return;

    const newItem: WatchlistItem = {
      symbol: upperSymbol,
      price: '...',
      change: '...',
      lastUpdated: Date.now()
    };

    setWatchlist(prev => [newItem, ...prev]);
    // Trigger a background update for this new item
    updateWatchlistPrices([upperSymbol]).then(updates => {
      if (updates.length > 0) {
        setWatchlist(prev => prev.map(item => 
          item.symbol === upperSymbol ? updates[0] : item
        ));
      }
    });
  };

  const removeFromWatchlist = (sym: string) => {
    setWatchlist(prev => prev.filter(item => item.symbol !== sym));
  };

  const handleRefreshWatchlist = async () => {
    if (watchlist.length === 0) return;
    setRefreshingWatchlist(true);
    try {
      const symbols = watchlist.map(w => w.symbol);
      const updates = await updateWatchlistPrices(symbols);
      
      setWatchlist(prev => {
        const updatedList = prev.map(item => {
          const update = updates.find(u => u.symbol === item.symbol);
          return update ? update : item;
        });
        return updatedList;
      });
    } catch (err) {
      console.error("Failed to refresh watchlist", err);
    } finally {
      setRefreshingWatchlist(false);
    }
  };

  const selectFromWatchlist = (sym: string) => {
    setSymbol(sym);
    // Optional: Automatically trigger analysis when selected?
    // Let's leave it to user to click Check, or we can auto-trigger.
    // Auto-trigger provides smoother "Quick Access" experience.
    // We need to wrap handleAnalyze to accept no-event calls.
    // Wait, handleAnalyze uses current state 'symbol', which won't be updated yet inside this closure.
    // We need a useEffect or simply update state and call a function that takes the symbol as arg.
    // Simpler: Just set symbol. User clicks Check.
    // BETTER: Call analyze with the passed symbol directly.
    
    // Using a timeout to allow state update or passing arg directly would be cleaner but let's just set input for now.
    // Actually, to satisfy "quick access", auto-running it is nicer.
    // I'll extract the logic or just set symbol and let user confirm settings (like history toggle).
    // Let's just set symbol for safety.
  };

  const isInWatchlist = watchlist.some(w => w.symbol.toUpperCase() === symbol.toUpperCase());

  return (
    <div className="max-w-5xl mx-auto">
       <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Symbol Check</h2>
        <p className="text-slate-400">Get real-time intraday insights for any EGX30 stock.</p>
      </div>

      <div className="max-w-xl mx-auto mb-10">
        <form onSubmit={handleAnalyze} className="relative z-10">
          <div className="relative flex items-center">
            <Search className="absolute left-4 z-20 text-slate-400 w-5 h-5" />
            <input
              type="text"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value)}
              placeholder="Enter Stock Symbol (e.g., COMI)..."
              className="w-full bg-slate-800 border border-slate-700 text-white pl-12 pr-32 py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-slate-500 shadow-lg transition-all"
            />
            <div className="absolute right-2 top-2 bottom-2 flex gap-2">
               {symbol.trim() && (
                 <button
                   type="button"
                   onClick={addToWatchlist}
                   disabled={isInWatchlist}
                   className={clsx(
                     "px-3 rounded-lg flex items-center justify-center transition-colors",
                     isInWatchlist 
                       ? "text-emerald-400 bg-emerald-400/10 cursor-default" 
                       : "text-slate-400 hover:text-yellow-400 hover:bg-slate-700"
                   )}
                   title={isInWatchlist ? "Saved to Watchlist" : "Add to Watchlist"}
                 >
                   {isInWatchlist ? <Star className="w-5 h-5 fill-current" /> : <Plus className="w-5 h-5" />}
                 </button>
               )}
               <button
                type="submit"
                disabled={loading || !symbol}
                className="bg-blue-600 hover:bg-blue-500 text-white px-4 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Check"}
              </button>
            </div>
          </div>
        </form>

        <div className="mt-4 flex justify-center">
          <label className="flex items-center gap-3 cursor-pointer group p-2 rounded-lg hover:bg-slate-800/50 transition-colors select-none">
            <div className="relative">
              <input 
                type="checkbox" 
                className="peer sr-only"
                checked={includeHistory}
                onChange={(e) => setIncludeHistory(e.target.checked)}
              />
              <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </div>
            <div className="flex items-center gap-2 text-slate-400 group-hover:text-slate-200 transition-colors text-sm font-medium">
              <History className="w-4 h-4" />
              Fetch Historical Data (Last 5 days)
            </div>
          </label>
        </div>
      </div>

      <Watchlist 
        items={watchlist} 
        onRemove={removeFromWatchlist} 
        onSelect={selectFromWatchlist} 
        onRefresh={handleRefreshWatchlist}
        loading={refreshingWatchlist}
      />

      {error && (
         <div className="max-w-xl mx-auto mb-8 p-4 bg-rose-900/20 border border-rose-900/50 rounded-lg text-rose-200 text-center">
           {error}
         </div>
      )}

      {!result && !loading && watchlist.length === 0 && (
        <div className="text-center text-slate-600 py-12">
          <TrendingUp className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p>Enter a symbol above or add to watchlist to start.</p>
        </div>
      )}

      {result && <AnalysisResult result={result} />}
    </div>
  );
};

export default SymbolAnalyzer;
