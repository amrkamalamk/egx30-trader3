import React from 'react';
import { AnalysisType } from '../types';
import { Image, Search, Radar } from 'lucide-react';
import clsx from 'clsx';

interface TabNavigationProps {
  currentTab: AnalysisType;
  onTabChange: (tab: AnalysisType) => void;
}

const TabNavigation: React.FC<TabNavigationProps> = ({ currentTab, onTabChange }) => {
  const tabs = [
    { id: AnalysisType.SCREENSHOT, label: 'Chart Screenshot', icon: Image },
    { id: AnalysisType.SYMBOL, label: 'Symbol Check', icon: Search },
    { id: AnalysisType.MARKET_SCAN, label: 'Auto Scan', icon: Radar },
  ];

  return (
    <div className="flex justify-center mb-8 px-4">
      <div className="flex p-1 bg-slate-800 rounded-2xl border border-slate-700">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={clsx(
                "flex items-center gap-2 px-4 py-2.5 md:px-6 md:py-3 rounded-xl text-sm md:text-base font-medium transition-all duration-200",
                isActive 
                  ? "bg-slate-700 text-white shadow-sm" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-700/50"
              )}
            >
              <Icon className={clsx("w-4 h-4 md:w-5 md:h-5", isActive ? "text-blue-400" : "text-slate-500")} />
              {tab.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default TabNavigation;
