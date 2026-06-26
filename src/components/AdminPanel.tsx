import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck, DollarSign, Settings, Layers, RefreshCw, AlertOctagon, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { Provider, Dex } from '../types';

interface AdminPanelProps {
  stats: any;
  providers: Provider[];
  dexes: Dex[];
  settings: any;
  onUpdateSettings: (newSettings: any) => Promise<boolean>;
}

export default function AdminPanel({ stats, providers, dexes, settings, onUpdateSettings }: AdminPanelProps) {
  const [breaker, setBreaker] = useState<boolean>(settings.circuitBreakerActive);
  const [platformFee, setPlatformFee] = useState<number>(settings.platformFeePercent);
  const [gasMultiplier, setGasMultiplier] = useState<number>(settings.gasMultiplier);
  const [minProfit, setMinProfit] = useState<number>(settings.minProfitThresholdUsd);

  // Lists for local state adjustments
  const [localProviders, setLocalProviders] = useState<Provider[]>(providers);
  const [localDexes, setLocalDexes] = useState<Dex[]>(dexes);

  // Treasury withdrawal states
  const [withdrawAmount, setWithdrawAmount] = useState<number>(10000);
  const [recipient, setRecipient] = useState<string>('0x9aD267f82782782782782782782782782784aceC');
  const [withdrawStatus, setWithdrawStatus] = useState<string>('');
  const [withdrawLoading, setWithdrawLoading] = useState<boolean>(false);

  const [savingSettings, setSavingSettings] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Toggle active states
  const toggleProvider = (id: string) => {
    setLocalProviders(prev => prev.map(p => p.id === id ? { ...p, active: !p.active } : p));
  };

  const toggleDex = (id: string) => {
    setLocalDexes(prev => prev.map(d => d.id === id ? { ...d, active: !d.active } : d));
  };

  // Trigger settings saving to backend
  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSaveSuccess(false);
    try {
      const payload = {
        platformFeePercent: platformFee,
        circuitBreakerActive: breaker,
        gasMultiplier,
        minProfitThresholdUsd: minProfit,
        updatedProviders: localProviders,
        updatedDexes: localDexes
      };
      
      const success = await onUpdateSettings(payload);
      if (success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  // Withdraw Treasury Revenue
  const handleWithdrawTreasury = async () => {
    if (!withdrawAmount || withdrawAmount <= 0) return;
    setWithdrawLoading(true);
    setWithdrawStatus('');
    try {
      const res = await fetch('/api/treasury/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amount: withdrawAmount,
          asset: 'USDC',
          recipientAddress: recipient
        })
      });
      const data = await res.json();
      if (data.success) {
        setWithdrawStatus(`✓ Withdrawal successful. Transferred ${withdrawAmount} USDC to ${recipient.substring(0, 8)}...`);
      } else {
        setWithdrawStatus(`❌ Withdrawal failed: ${data.error}`);
      }
    } catch (err) {
      setWithdrawStatus('❌ Network error communicating with treasury.');
    } finally {
      setWithdrawLoading(false);
    }
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* PANEL TITLE */}
      <div>
        <h2 className="text-xl sm:text-2xl font-bold font-sans text-slate-100 tracking-tight">Protocol Owner Admin Portal</h2>
        <p className="font-sans text-xs text-slate-400 font-mono text-amber-500 uppercase tracking-widest">Operator Authorization Required</p>
      </div>

      {/* TWO COLUMN GRID */}
      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* COLUMN 1: GENERAL & SECURITY SETTINGS */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* SECURITY CIRCUIT BREAKER */}
          <div className={`p-6 rounded-xl border flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-colors ${
            breaker 
              ? 'bg-red-950/20 border-red-800 text-red-200' 
              : 'bg-slate-950/60 border-slate-850 text-slate-300'
          }`}>
            <div className="flex items-start space-x-3.5">
              <AlertOctagon className={`h-8 w-8 mt-0.5 ${breaker ? 'text-red-500 animate-bounce' : 'text-slate-500'}`} />
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-100">Global Protocol Circuit Breaker</h3>
                <p className="font-sans text-xs text-slate-400 leading-relaxed mt-0.5">
                  When triggered, all flash-loan routing strategies are paused atomically. Users cannot execute loans until this breaker is reset.
                </p>
              </div>
            </div>

            <button
              onClick={() => setBreaker(!breaker)}
              className={`px-4 py-2 rounded-lg font-sans text-xs font-extrabold shadow-sm cursor-pointer whitespace-nowrap transition-colors ${
                breaker
                  ? 'bg-red-500 hover:bg-red-400 text-slate-950'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-200'
              }`}
            >
              {breaker ? 'Reset Breaker (Pause OFF)' : 'Trigger Emergency Pause'}
            </button>
          </div>

          {/* PROTOCOL FORM PARAMETERS */}
          <div className="bg-slate-950/80 border border-slate-855 p-6 rounded-xl space-y-6">
            <h3 className="font-sans font-bold text-sm text-slate-200 pb-3 border-b border-slate-900">Manage Operational Multipliers</h3>
            
            <div className="grid md:grid-cols-3 gap-6">
              
              <div className="space-y-2">
                <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Performance fee Bps</label>
                <div className="relative">
                  <input
                    type="number"
                    value={platformFee}
                    onChange={(e) => setPlatformFee(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-2 rounded font-mono text-xs focus:border-amber-500 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 font-mono text-[10px] text-slate-500">%</span>
                </div>
                <p className="text-[10px] text-slate-500">10% is platform baseline yield share.</p>
              </div>

              <div className="space-y-2">
                <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Gas Cost Multiplier</label>
                <div className="relative">
                  <input
                    type="number"
                    step="0.1"
                    value={gasMultiplier}
                    onChange={(e) => setGasMultiplier(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-2 rounded font-mono text-xs focus:border-amber-500 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 font-mono text-[10px] text-slate-500">x</span>
                </div>
                <p className="text-[10px] text-slate-500">Buffer multiplier for gas price hikes.</p>
              </div>

              <div className="space-y-2">
                <label className="font-mono text-[10px] text-slate-400 uppercase tracking-wider block">Min profit trigger thresh</label>
                <div className="relative">
                  <input
                    type="number"
                    value={minProfit}
                    onChange={(e) => setMinProfit(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-2 rounded font-mono text-xs focus:border-amber-500 outline-none"
                  />
                  <span className="absolute right-3 top-2.5 font-mono text-[10px] text-slate-500">USD</span>
                </div>
                <p className="text-[10px] text-slate-500">Reverts tx if profit is below threshold.</p>
              </div>

            </div>

            {/* UPGRADEABLE ADAPTER CONTRACTS PANEL */}
            <div className="grid md:grid-cols-2 gap-6 pt-4 border-t border-slate-900">
              
              {/* LIQUIDITY PROVIDERS */}
              <div className="space-y-3">
                <h4 className="font-sans font-bold text-xs text-slate-300 uppercase tracking-wider">Modular Flash Adapters</h4>
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-lg border border-slate-900">
                  {localProviders.map(p => (
                    <div key={p.id} className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-sans font-bold text-slate-300 block">{p.name}</span>
                        <div className="flex flex-wrap gap-x-2 gap-y-0.5 mt-0.5 text-[9px] font-mono text-slate-500">
                          <span>{p.type} Adapter</span>
                          {p.liquidity && <span>• Liq: ${(p.liquidity / 1000000).toFixed(0)}M</span>}
                          {p.supportedAssets && <span>• Pools: {p.supportedAssets.join(', ')}</span>}
                        </div>
                      </div>
                      <button
                        onClick={() => toggleProvider(p.id)}
                        className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider cursor-pointer ${
                          p.active 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                        }`}
                      >
                        {p.active ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* DEX ROUTE INTEGRATIONS */}
              <div className="space-y-3">
                <h4 className="font-sans font-bold text-xs text-slate-300 uppercase tracking-wider">DEX Integrations</h4>
                <div className="space-y-2 bg-slate-900/30 p-4 rounded-lg border border-slate-900">
                  {localDexes.map(d => (
                    <div key={d.id} className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-sans font-bold text-slate-300 block">{d.name}</span>
                        <span className="font-mono text-[9px] text-slate-500">Pool swap fee: {(d.feeRate*100).toFixed(2)}%</span>
                      </div>
                      <button
                        onClick={() => toggleDex(d.id)}
                        className={`px-2 py-0.5 rounded font-mono text-[9px] uppercase tracking-wider cursor-pointer ${
                          d.active 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-slate-800 text-slate-500 border border-slate-700/50'
                        }`}
                      >
                        {d.active ? 'ACTIVE' : 'INACTIVE'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            <div className="pt-4 border-t border-slate-900 flex items-center justify-between">
              <span className="font-sans text-[10px] text-slate-500">Ensure multi-route integrity has been verified via Foundry test suite before saving.</span>
              <div className="flex items-center space-x-3">
                {saveSuccess && (
                  <div className="flex items-center space-x-1 text-emerald-400 font-sans text-xs">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>Config Secured!</span>
                  </div>
                )}
                <button
                  onClick={handleSaveSettings}
                  disabled={savingSettings}
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans text-xs font-bold rounded cursor-pointer transition-all disabled:opacity-50"
                >
                  {savingSettings ? 'Securing Config...' : 'Apply Operational Parameters'}
                </button>
              </div>
            </div>

          </div>

        </div>

        {/* COLUMN 2: TREASURY CASH FLOWS & WALLET WITHDRAWALS */}
        <div className="space-y-6">
          <div className="bg-slate-950/80 border border-slate-855 p-6 rounded-xl space-y-6 h-full flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="font-sans font-bold text-sm text-slate-200 pb-3 border-b border-slate-900">Oskayi Treasury Controls</h3>
              
              <div className="space-y-2 bg-slate-900/30 p-4 rounded-lg border border-slate-900">
                <span className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">Unallocated Protocol Revenue</span>
                <p className="font-sans font-extrabold text-2xl text-emerald-400">${(stats?.totalRevenue || 2435000).toLocaleString()}</p>
                <span className="font-sans text-[10px] text-slate-400 block mt-1 leading-relaxed">
                  Collected from our 10% platform yield cuts during successful flash loan execution blocks.
                </span>
              </div>

              {/* WITHDRAWAL FORM */}
              <div className="space-y-3 pt-4 border-t border-slate-900">
                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">Withdrawal Amount (USDC)</label>
                  <input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(parseFloat(e.target.value) || 0)}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded font-mono text-xs focus:border-amber-500 outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="font-mono text-[10px] text-slate-500 uppercase tracking-wider block">Recipient Multisig Address</label>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 text-slate-200 px-3 py-1.5 rounded font-mono text-[10px] focus:border-amber-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6">
              {withdrawStatus && (
                <p className={`font-sans text-[11px] mb-3 leading-relaxed ${withdrawStatus.includes('❌') ? 'text-red-400' : 'text-emerald-400'}`}>
                  {withdrawStatus}
                </p>
              )}

              <button
                onClick={handleWithdrawTreasury}
                disabled={withdrawLoading || withdrawAmount <= 0 || !recipient}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 font-sans text-xs font-bold rounded-lg flex items-center justify-center space-x-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {withdrawLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin text-amber-500" />
                ) : (
                  <DollarSign className="h-4 w-4 text-emerald-500" />
                )}
                <span>Authorize Treasury Withdrawal</span>
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
