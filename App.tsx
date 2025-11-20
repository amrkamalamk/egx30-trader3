import React, { useState } from 'react';
import Header from './components/Header';
import TabNavigation from './components/TabNavigation';
import ImageAnalyzer from './components/ImageAnalyzer';
import SymbolAnalyzer from './components/SymbolAnalyzer';
import MarketScanner from './components/MarketScanner';
import { AnalysisType } from './types';

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<AnalysisType>(AnalysisType.SCREENSHOT);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-blue-500/30">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <TabNavigation currentTab={currentTab} onTabChange={setCurrentTab} />
        
        <div className="mt-8 animate-in fade-in zoom-in-95 duration-300">
          {currentTab === AnalysisType.SCREENSHOT && <ImageAnalyzer />}
          {currentTab === AnalysisType.SYMBOL && <SymbolAnalyzer />}
          {currentTab === AnalysisType.MARKET_SCAN && <MarketScanner />}
        </div>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900 py-8 mt-auto">
         <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
           <p>Market data and analysis provided by AI. Trading involves risk. Use for informational purposes only.</p>
         </div>
      </footer>
    </div>
  );
};

export default App;