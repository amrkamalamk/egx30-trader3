import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import { analyzeChartImage } from '../services/geminiService';
import AnalysisResult from './AnalysisResult';
import { AnalysisResultData } from '../types';

const ImageAnalyzer: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResultData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    } else {
      setError("Please upload a valid image file.");
    }
  };

  const handleAnalyze = async () => {
    if (!image) return;
    setLoading(true);
    setError(null);
    try {
      const data = await analyzeChartImage(image);
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-white mb-2">Chart Analysis</h2>
        <p className="text-slate-400">Upload a screenshot of an EGX30 stock chart for instant AI technical analysis.</p>
      </div>

      {!image ? (
        <div 
          className="border-2 border-dashed border-slate-700 rounded-2xl p-12 flex flex-col items-center justify-center bg-slate-800/30 hover:bg-slate-800/50 transition-all cursor-pointer group"
          onClick={() => fileInputRef.current?.click()}
        >
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
            <Upload className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-xl font-medium text-white mb-2">Drop your screenshot here</h3>
          <p className="text-slate-400 text-sm">or click to browse</p>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 relative">
            <button 
              onClick={handleClear}
              className="absolute top-4 right-4 p-2 bg-slate-900/80 hover:bg-rose-500 text-white rounded-full transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative h-64 md:h-96 w-full rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
               <img src={image} alt="Chart Analysis" className="max-w-full max-h-full object-contain" />
            </div>
            
            <div className="mt-6 flex justify-center">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-lg font-semibold flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-600/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
                {loading ? "Analyzing..." : "Analyze Chart"}
              </button>
            </div>
          </div>

          {error && (
             <div className="p-4 bg-rose-900/20 border border-rose-900/50 rounded-lg text-rose-200 text-center">
               {error}
             </div>
          )}

          {result && <AnalysisResult result={result} />}
        </div>
      )}
    </div>
  );
};

export default ImageAnalyzer;
