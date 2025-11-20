
import React, { useState } from 'react';
import { Radar, Loader2, RefreshCw, Target } from 'lucide-react';
import { scanMarket, suggestScalpingStocks } from '../services/geminiService';
import AnalysisResult from './AnalysisResult';
import { AnalysisResultData } from '../types';

const MarketScanner: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [scanType, setScanType] = useState<'scan' | 'scalp' | null>(null);

  const handleScan = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setScanType('scan');
    
    try {
      const data = await scanMarket();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Scan failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSuggest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    setScanType('scalp');

    try {
      const data = await suggestScalpingStocks();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Suggestion failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
       <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">EGX30 Auto-Scan</h2>
        <p className="text-slate-400">AI-powered sweep of today's market for top trading opportunities.</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-10">
        <button
          onClick={handleScan}
          disabled={loading}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-emerald-600 font-pj rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-emerald-500 shadow-lg shadow-emerald-600/30"
        >
          {loading && scanType === 'scan' ? (
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
          ) : (
            <Radar className="w-6 h-6 mr-2 group-hover:rotate-12 transition-transform" />
          )}
          Start Market Scan
        </button>

        <button
          onClick={handleSuggest}
          disabled={loading}
          className="group relative inline-flex items-center justify-center px-8 py-4 font-semibold text-white transition-all duration-200 bg-blue-600 font-pj rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-500 shadow-lg shadow-blue-600/30"
        >
          {loading && scanType === 'scalp' ? (
            <Loader2 className="w-6 h-6 animate-spin mr-2" />
          ) : (
            <Target className="w-6 h-6 mr-2" />
          )}
          Suggest Scalps (1% Target)
        </button>
      </div>

      {error && (
         <div className="max-w-xl mx-auto mb-8 p-4 bg-rose-900/20 border border-rose-900/50 rounded-lg text-rose-200 text-center">
           {error}
         </div>
      )}

      {!result && !loading && (
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center opacity-50 mt-12">
            <div className="p-6 border border-slate-700 rounded-xl bg-slate-800/30">
                <div className="text-4xl mb-2">🚀</div>
                <h3 className="text-slate-300 font-medium">Top Gainers</h3>
            </div>
            <div className="p-6 border border-slate-700 rounded-xl bg-slate-800/30">
                <div className="text-4xl mb-2">🎯</div>
                <h3 className="text-slate-300 font-medium">Scalping Targets</h3>
            </div>
            <div className="p-6 border border-slate-700 rounded-xl bg-slate-800/30">
                <div className="text-4xl mb-2">⚡</div>
                <h3 className="text-slate-300 font-medium">Volume Spikes</h3>
            </div>
         </div>
      )}

      {result && <AnalysisResult result={result} />}
    </div>
  );
};

export default MarketScanner;
