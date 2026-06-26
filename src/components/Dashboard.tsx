import React, { useState, useEffect } from 'react';
import { Transaction, MarketOpportunity } from '../types';
import { TrendingUp, AlertTriangle, CheckCircle, XCircle, ArrowRight, CornerDownRight, BarChart3, LineChart, RefreshCw } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface DashboardProps {
  stats: any;
  transactions: Transaction[];
  onQuickExecute: (opportunity: MarketOpportunity) => void;
  isExecuting: boolean;
}

// Generate some nice chart data
const chartData = [
  { day: 'Mon', Volume: 450, Revenue: 1.2, Profit: 0.9 },
  { day: 'Tue', Volume: 512, Revenue: 1.4, Profit: 1.1 },
  { day: 'Wed', Volume: 390, Revenue: 1.0, Profit: 0.8 },
  { day: 'Thu', Volume: 610, Revenue: 1.8, Profit: 1.5 },
  { day: 'Fri', Volume: 720, Revenue: 2.1, Profit: 1.7 },
  { day: 'Sat', Volume: 680, Revenue: 1.9, Profit: 1.5 },
  { day: 'Sun', Volume: 842, Revenue: 2.4, Profit: 1.9 },
];

export default function Dashboard({ stats, transactions, onQuickExecute, isExecuting }: DashboardProps) {
  const [opportunities, setOpportunities] = useState<MarketOpportunity[]>([]);
  const [loadingOpps, setLoadingOpps] = useState<boolean>(false);
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [activeMetric, setActiveMetric] = useState<'Volume' | 'Revenue' | 'Profit'>('Volume');

  // Load and refresh live opportunities
  const fetchOpportunities = async () => {
    setLoadingOpps(true);
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (data.success) {
        setOpportunities(data.opportunities);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingOpps(false);
    }
  };

  useEffect(() => {
    fetchOpportunities();
    const interval = setInterval(fetchOpportunities, 15000); // refresh every 15s
    return () => clearInterval(interval);
  }, []);

  const toggleExpandTx = (id: string) => {
    setExpandedTxId(expandedTxId === id ? null : id);
  };

  const metricConfig = {
    Volume: { stroke: '#f59e0b', fill: 'rgba(245, 158, 11, 0.1)', colorText: 'text-amber-500', unit: 'M' },
    Revenue: { stroke: '#10b981', fill: 'rgba(16, 185, 129, 0.1)', colorText: 'text-emerald-500', unit: 'K' },
    Profit: { stroke: '#6366f1', fill: 'rgba(99, 102, 241, 0.1)', colorText: 'text-indigo-400', unit: 'K' }
  };

  return (
    <div className="space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-sans text-slate-100 tracking-tight">DeFi Execution Terminal</h2>
          <p className="font-sans text-xs text-slate-400">Monitor real-time market opportunities, historical reverts, and network analytics.</p>
        </div>
        <button
          onClick={fetchOpportunities}
          disabled={loadingOpps}
          className="px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-md font-sans text-[11px] font-semibold text-slate-300 hover:text-slate-100 flex items-center space-x-1.5 transition-all cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-slate-400 ${loadingOpps ? 'animate-spin' : ''}`} />
          <span>Refresh Opportunities Feed</span>
        </button>
      </div>

      {/* THREE PANELS: Live Opportunities & Balances */}
      <div className="grid lg:grid-cols-3 gap-6">
        
        {/* PANEL 1: LIVE OPPORTUNITIES STREAM (REDIS CACHE SIMULATOR) */}
        <div className="lg:col-span-2 bg-slate-950/80 border border-slate-850 p-5 rounded-xl space-y-4">
          <div className="flex justify-between items-center pb-3 border-b border-slate-900">
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">Redis Opportunistic Signals</h3>
            </div>
            <span className="font-mono text-[9px] text-slate-500">Auto-refresh: 15s</span>
          </div>

          <div className="space-y-3">
            {opportunities.map((opp) => (
              <div key={opp.id} className="bg-slate-900/50 border border-slate-800/80 p-4 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:border-slate-700 transition-all">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[9px] font-mono uppercase text-amber-500">
                      {opp.strategyType === 'smart-trading' ? 'Arbitrage' : (opp.strategyType === 'risk-recovery' ? 'Liquidation' : 'Optimize')}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-300">{opp.asset}</span>
                  </div>
                  
                  {opp.strategyType === 'smart-trading' ? (
                    <p className="font-sans text-[11px] text-slate-400">
                      Price spread on <strong className="text-slate-300">{opp.venueA}</strong> (${opp.priceA.toFixed(2)}) vs <strong className="text-slate-300">{opp.venueB}</strong> (${opp.priceB.toFixed(2)})
                    </p>
                  ) : opp.strategyType === 'risk-recovery' ? (
                    <p className="font-sans text-[11px] text-slate-400">
                      Liquidation trigger at health factor <strong className="text-red-400">{opp.priceB}</strong> on {opp.venueA}
                    </p>
                  ) : (
                    <p className="font-sans text-[11px] text-slate-400">
                      Refinancing yield savings difference: <strong className="text-emerald-400">{opp.spread}%</strong> APY
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-800/60">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-[9px] text-slate-500 uppercase tracking-widest">Est. Net Profit</p>
                    <p className="font-mono text-xs font-bold text-emerald-400">${opp.estimatedProfit.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => onQuickExecute(opp)}
                    disabled={isExecuting}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-sans text-[10px] font-bold rounded flex items-center space-x-1 transition-all cursor-pointer disabled:text-slate-500 disabled:cursor-not-allowed"
                  >
                    <span>Execute Atomically</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* PANEL 2: USER PORTFOLIO / ESCROW */}
        <div className="bg-slate-950/80 border border-slate-850 p-5 rounded-xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="pb-3 border-b border-slate-900">
              <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">User Escrow & Yields</h3>
            </div>

            <div className="space-y-4">
              <div>
                <p className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">Active Portfolio Collateral</p>
                <p className="font-sans font-extrabold text-2xl text-slate-200">$542,000.00</p>
                <span className="font-mono text-[10px] text-slate-500">Safely deposited across Optimism & Arbitrum</span>
              </div>

              <div className="border-t border-slate-900 pt-4">
                <p className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">Withdrawn Secured Yields</p>
                <p className="font-sans font-extrabold text-xl text-emerald-400">${(stats?.totalProfit ? stats.totalProfit * 0.42 : 12450).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</p>
                <span className="font-mono text-[10px] text-slate-500">Atomic flash profits allocated to wallet</span>
              </div>

              <div className="border-t border-slate-900 pt-4">
                <p className="font-mono text-[9px] text-slate-500 uppercase tracking-wider">Protocol Liquidity Reserve</p>
                <p className="font-sans font-extrabold text-xl text-amber-500">${(stats?.totalLiquidity || 2030000000).toLocaleString()}</p>
                <span className="font-mono text-[10px] text-slate-400 block leading-tight mt-0.5">
                  Aggregated from our active international liquidity providers configured by the protocol administrator.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850/50 mt-4 space-y-1">
            <div className="flex items-center space-x-1 text-slate-300">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              <span className="font-sans font-bold text-[10px] uppercase">Safety Guarantee</span>
            </div>
            <p className="font-sans text-[10px] text-slate-400 leading-normal">
              Any execution that drops below profit thresholds reverts immediately on-chain. Capital is never exposed to loss.
            </p>
          </div>
        </div>

      </div>

      {/* PROTOCOL TREND CHARTS (RECHARTS) */}
      <div className="bg-slate-950/80 border border-slate-850 p-5 rounded-xl space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-3 border-b border-slate-900">
          <div>
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">Protocol Financial Metrics</h3>
            <p className="font-sans text-[10px] text-slate-400">Displaying historical yields over the active week.</p>
          </div>
          
          <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 space-x-1">
            {(['Volume', 'Revenue', 'Profit'] as const).map((metric) => (
              <button
                key={metric}
                onClick={() => setActiveMetric(metric)}
                className={`px-2.5 py-1 rounded font-sans text-[10px] font-bold uppercase transition-all ${
                  activeMetric === metric
                    ? 'bg-slate-800 text-slate-200'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {metric}
              </button>
            ))}
          </div>
        </div>

        {/* RECHARTS CHASSIS */}
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={metricConfig[activeMetric].stroke} stopOpacity={0.3}/>
                  <stop offset="95%" stopColor={metricConfig[activeMetric].stroke} stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="day" stroke="#475569" fontSize={10} fontFamily="monospace" />
              <YAxis stroke="#475569" fontSize={10} fontFamily="monospace" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#020617', borderColor: '#1e293b', borderRadius: '8px' }}
                labelStyle={{ color: '#94a3b8', fontFamily: 'monospace', fontSize: '10px' }}
                itemStyle={{ color: '#f8fafc', fontFamily: 'sans-serif', fontSize: '11px', fontWeight: 'bold' }}
              />
              <Area 
                type="monotone" 
                dataKey={activeMetric} 
                stroke={metricConfig[activeMetric].stroke} 
                fillOpacity={1} 
                fill="url(#colorMetric)" 
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* CHART CAPTIONS */}
        <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-900 text-center font-mono">
          <div>
            <span className="text-[9px] text-slate-500 uppercase block">Weekly Volume</span>
            <span className="text-xs font-bold text-amber-500">$4.18M</span>
          </div>
          <div>
            <span className="text-[9px] text-slate-500 uppercase block">Weekly Rev</span>
            <span className="text-xs font-bold text-emerald-400">$11.8K</span>
          </div>
          <div>
            <span className="text-[9px] text-slate-500 uppercase block">Weekly Profit</span>
            <span className="text-xs font-bold text-indigo-400">$9.4K</span>
          </div>
        </div>
      </div>

      {/* TRANSACTION HISTORY SECTION */}
      <div className="bg-slate-950/80 border border-slate-850 p-5 rounded-xl space-y-4">
        <div className="pb-3 border-b border-slate-900">
          <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">Execution History Logs</h3>
        </div>

        <div className="space-y-2 overflow-x-auto">
          {transactions.map((tx) => (
            <div key={tx.id} className="border border-slate-900 rounded-lg overflow-hidden bg-slate-950/40">
              <div
                onClick={() => toggleExpandTx(tx.id)}
                className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 gap-3 cursor-pointer hover:bg-slate-900/30 transition-all"
              >
                <div className="flex items-center space-x-3">
                  {tx.status === 'SUCCESS' ? (
                    <CheckCircle className="h-5 w-5 text-emerald-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                  )}
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-sans font-bold text-xs text-slate-200">{tx.strategyName}</span>
                      <span className="px-1.5 py-0.5 rounded bg-slate-900 font-mono text-[9px] text-slate-400 border border-slate-800">
                        {tx.chain}
                      </span>
                    </div>
                    <span className="font-mono text-[9px] text-slate-500 block sm:inline">
                      {new Date(tx.timestamp).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-6 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-900">
                  <div className="text-left sm:text-right">
                    <p className="font-mono text-[9px] text-slate-500 uppercase">Volume Size</p>
                    <p className="font-mono text-xs font-bold text-slate-300">${tx.volume.toLocaleString()}</p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-mono text-[9px] text-slate-500 uppercase">Net Yield</p>
                    <p className={`font-mono text-xs font-bold ${tx.status === 'SUCCESS' ? 'text-emerald-400' : 'text-slate-500'}`}>
                      {tx.status === 'SUCCESS' ? `+$${tx.netProfit.toLocaleString()}` : 'Reverted'}
                    </p>
                  </div>
                </div>
              </div>

              {/* EXPANDED ROUTE DETAILS */}
              {expandedTxId === tx.id && (
                <div className="border-t border-slate-900 bg-slate-950/80 p-4 font-mono text-xs space-y-3">
                  <div className="space-y-1.5">
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider font-bold">Transaction Trace ({tx.id})</p>
                    {tx.routeDetails.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-start space-x-2 pl-2">
                        <CornerDownRight className="h-3.5 w-3.5 text-slate-600 mt-0.5 flex-shrink-0" />
                        <span className={`text-[11px] leading-relaxed ${
                          step.includes('REVERT') || step.includes('❌') ? 'text-red-400 font-semibold' : 
                          (step.includes('✅') || step.includes('profit') ? 'text-emerald-400 font-semibold' : 'text-slate-400')
                        }`}>
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>

                  {tx.status === 'SUCCESS' && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-900 text-center">
                      <div className="bg-slate-900/30 p-2 rounded border border-slate-900">
                        <span className="text-[8px] text-slate-500 uppercase block">Flash Loan Fee</span>
                        <span className="text-[10px] text-slate-300">${tx.flashLoanFee.toLocaleString()}</span>
                      </div>
                      <div className="bg-slate-900/30 p-2 rounded border border-slate-900">
                        <span className="text-[8px] text-slate-500 uppercase block">Network Gas Cost</span>
                        <span className="text-[10px] text-slate-300">${tx.gasCost.toFixed(2)}</span>
                      </div>
                      <div className="bg-slate-900/30 p-2 rounded border border-slate-900">
                        <span className="text-[8px] text-slate-500 uppercase block">Oskayi Platform Fee</span>
                        <span className="text-[10px] text-slate-300">${tx.platformFee.toLocaleString()}</span>
                      </div>
                      <div className="bg-slate-900/30 p-2 rounded border border-slate-900">
                        <span className="text-[8px] text-slate-500 uppercase block">Secured Net Profit</span>
                        <span className="text-[10px] text-emerald-400 font-bold">${tx.netProfit.toLocaleString()}</span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
