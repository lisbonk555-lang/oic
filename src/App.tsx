import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import Dashboard from './components/Dashboard';
import StrategyMarketplace from './components/StrategyMarketplace';
import OskayiVisionFinancer from './components/OskayiVisionFinancer';
import DeFiSlides from './components/DeFiSlides';
import FlashLoanModules from './components/FlashLoanModules';
import ContractExplorer from './components/ContractExplorer';
import TestingSuite from './components/TestingSuite';
import AdminPanel from './components/AdminPanel';
import { Transaction, SystemStats, Provider, Dex, MarketOpportunity } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('landing');
  const [selectedChain, setSelectedChain] = useState<'Base' | 'Ethereum' | 'Arbitrum' | 'Optimism'>('Base');
  
  // Platform core state
  const [stats, setStats] = useState<SystemStats | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [dexes, setDexes] = useState<Dex[]>([]);
  const [settings, setSettings] = useState<any>(null);

  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [loadingApp, setLoadingApp] = useState<boolean>(true);

  // Fetch core telemetry on load
  const loadStats = async () => {
    try {
      const res = await fetch('/api/stats');
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setProviders(data.providers);
        setDexes(data.dexes);
        setSettings(data.settings);
      }
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  const loadTransactions = async () => {
    try {
      const res = await fetch('/api/transactions');
      const data = await res.json();
      if (data.success) {
        setTransactions(data.transactions);
      }
    } catch (err) {
      console.error("Error loading transactions:", err);
    }
  };

  useEffect(() => {
    const init = async () => {
      await Promise.all([loadStats(), loadTransactions()]);
      setLoadingApp(false);
    };
    init();
  }, []);

  // API Call to execute a strategy
  const handleExecuteStrategy = async (payload: any): Promise<Transaction | null> => {
    setIsExecuting(true);
    try {
      const res = await fetch('/api/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success || data.transaction) {
        // Reload statistics and logs to update UI immediately
        await Promise.all([loadStats(), loadTransactions()]);
        return data.transaction;
      }
      return null;
    } catch (err) {
      console.error("Execution call failed:", err);
      return null;
    } finally {
      setIsExecuting(false);
    }
  };

  // Quick transition from dashboard opportunity feed directly to the Solidity Contract Parameter Builder
  const handleQuickExecute = async (opp: MarketOpportunity) => {
    setActiveTab('strategies');
  };

  // API Call to update operational settings in admin
  const handleUpdateSettings = async (payload: any): Promise<boolean> => {
    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setSettings(data.settings);
        setProviders(data.providers);
        setDexes(data.dexes);
        return true;
      }
      return false;
    } catch (err) {
      console.error("Update settings failed:", err);
      return false;
    }
  };

  if (loadingApp) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center space-y-4 font-sans text-slate-300">
        <div className="relative">
          <div className="h-12 w-12 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-bold text-slate-950 text-2xl tracking-wider">
            Ɔ
          </div>
          <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-500 border border-slate-950 animate-ping" />
        </div>
        <div className="flex flex-col items-center space-y-1">
          <span className="text-xs font-mono text-amber-500 tracking-widest uppercase font-medium">OSKAYI INSTANT CAPITAL</span>
          <span className="text-[10px] text-slate-500 animate-pulse">Establishing RPC network connections...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-400">
      
      {/* HEADER SECTION */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        selectedChain={selectedChain}
        setSelectedChain={setSelectedChain}
        isPaused={settings?.circuitBreakerActive || false}
      />

      {/* CORE BODY GRID */}
      <main 
        className="flex-1 pb-16 relative overflow-hidden"
        style={{ 
          backgroundImage: "linear-gradient(to bottom, rgba(3, 7, 18, 0.8), rgba(8, 10, 24, 0.93)), url('/src/assets/images/oskayi_institutional_bg_1782361829767.jpg')", 
          backgroundSize: 'cover', 
          backgroundAttachment: 'fixed', 
          backgroundPosition: 'center' 
        }}
      >
        {/* Decorative background glow accents for institutional atmosphere */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none -z-10" />
        <div className="absolute bottom-1/3 right-10 w-[600px] h-[600px] bg-indigo-500/10 rounded-full blur-[140px] pointer-events-none -z-10" />
        <div className="absolute top-1/2 left-10 w-[450px] h-[450px] bg-amber-500/5 rounded-full blur-[100px] pointer-events-none -z-10" />
        {activeTab === 'landing' && (
          <LandingPage stats={stats} setActiveTab={setActiveTab} />
        )}
        
        {activeTab === 'dashboard' && (
          <Dashboard
            stats={stats}
            transactions={transactions}
            onQuickExecute={handleQuickExecute}
            isExecuting={isExecuting}
          />
        )}

        {activeTab === 'strategies' && (
          <StrategyMarketplace
            providers={providers}
            onExecuteTx={handleExecuteStrategy}
            isExecuting={isExecuting}
          />
        )}

        {activeTab === 'vision' && (
          <OskayiVisionFinancer
            onExecuteTx={handleExecuteStrategy}
          />
        )}

        {activeTab === 'slides' && (
          <DeFiSlides />
        )}

        {activeTab === 'modules' && (
          <FlashLoanModules />
        )}

        {activeTab === 'contracts' && (
          <ContractExplorer />
        )}

        {activeTab === 'testing' && (
          <TestingSuite />
        )}

        {activeTab === 'admin' && (
          <AdminPanel
            stats={stats}
            providers={providers}
            dexes={dexes}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
          />
        )}
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center font-mono text-[10px] text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Oskayi Instant Capital Infrastructure. All rights reserved.</p>
          <div className="flex space-x-4">
            <span className="text-slate-600">Base RPC: SECURE</span>
            <span className="text-slate-600">EVM: CANCUN</span>
            <span className="text-slate-600">Secure Vault: ACTIVE</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
