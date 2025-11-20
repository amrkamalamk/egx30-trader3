import React, { useState, useEffect } from 'react';
import { TrendingUp, Download } from 'lucide-react';

const Header: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setIsInstallable(false);
    }
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-blue-600/20">
              <TrendingUp className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">EGX30<span className="text-blue-500">Pro</span></h1>
              <p className="text-xs text-slate-400 -mt-1">AI Trading Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
             {isInstallable && (
               <button 
                 onClick={handleInstallClick}
                 className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-blue-400 px-3 py-1.5 rounded-full text-xs font-medium border border-slate-700 transition-colors animate-in fade-in"
               >
                 <Download className="w-3.5 h-3.5" />
                 Install App
               </button>
             )}
             <div className="hidden md:block">
               <span className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs text-slate-400">
                 Powered by Google Gemini 2.5
               </span>
             </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;