import React from 'react';
import { Shield, Zap, TrendingUp, Cpu, Layers, Code, ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import DeFiSlides from './DeFiSlides';

interface LandingPageProps {
  stats: any;
  setActiveTab: (tab: string) => void;
}

export default function LandingPage({ stats, setActiveTab }: LandingPageProps) {
  return (
    <div className="space-y-16 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* HERO SECTION */}
      <div className="text-center space-y-8 relative py-6">
        <div className="absolute inset-0 bg-radial-gradient from-amber-500/10 via-emerald-500/5 to-transparent -z-10 rounded-full blur-3xl" />
        
        {/* Animated Badge */}
        <div className="inline-flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md border border-slate-800 text-slate-300 px-3.5 py-1.5 rounded-full font-mono text-[10px] tracking-widest uppercase shadow-md shadow-emerald-500/5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>V3 Liquidity Router Active</span>
        </div>

        {/* Core Titles */}
        <div className="space-y-4 max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-100 tracking-tight leading-none font-sans">
            Oskayi Instant Capital
          </h1>
          <p className="text-lg sm:text-xl font-mono text-amber-500 font-medium tracking-tight">
            "Instant Capital. Instant Execution. Powered by Flash Loans."
          </p>
          <p className="text-xs sm:text-sm font-mono text-slate-400 max-w-2xl mx-auto italic">
            "Borrow Millions for Seconds. Execute. Repay. Profit."
          </p>
          <div className="p-4 bg-slate-900/60 backdrop-blur-md border border-slate-800/80 rounded-xl max-w-2xl mx-auto space-y-1 shadow-lg">
            <span className="font-mono text-[9px] text-amber-400 uppercase tracking-widest font-bold">Featured Protocol Offering</span>
            <p className="text-xs font-mono text-slate-300">
              Borrow Millions or Billions of dollars within seconds without collateral and without any application fee. Execute Profit and Repay.
            </p>
          </div>
        </div>

        <p className="text-slate-400 font-sans text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
          The word <strong className="text-amber-500 font-medium">Oskayi</strong> means "a rich person" in a Ghanaian local language. 
          Oskayi Instant Capital provides institutional-grade liquidity infrastructure, tapping into leading on-chain liquidity pools 
          to execute complex transactions atomically without requiring collateral.
        </p>

        {/* CTA Button Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <button
            onClick={() => setActiveTab('vision')}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-sans text-xs font-bold rounded-lg flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/15 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4 animate-pulse" />
            <span>Oskayi Vision Financer</span>
          </button>

          <button
            onClick={() => setActiveTab('strategies')}
            className="w-full sm:w-auto px-6 py-3 bg-slate-900/80 backdrop-blur-sm hover:bg-slate-800 text-slate-200 border border-slate-800 font-sans text-xs font-semibold rounded-lg flex items-center justify-center space-x-2 cursor-pointer transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span>Launch Live Strategy Builder</span>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
        </div>
      </div>

      {/* STATS BENTO BOARD */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {[
          {
            label: 'TOTAL FLASH LOAN VOLUME',
            value: `$${(stats?.totalVolume || 842500000).toLocaleString()}`,
            desc: 'Multi-chain flash liquidity volume',
            color: 'from-amber-500/20 to-transparent'
          },
          {
            label: 'TOTAL LIQUIDITY TVL',
            value: `$${(stats?.totalLiquidity || 2030000000).toLocaleString()}`,
            desc: 'Aggregated through our international liquidity providers configured by the protocol administrator',
            color: 'from-emerald-500/20 to-transparent'
          },
          {
            label: 'PROTOCOL REVENUE',
            value: `$${(stats?.totalRevenue || 2435000).toLocaleString()}`,
            desc: '10% yield split collected on profits',
            color: 'from-purple-500/20 to-transparent'
          },
          {
            label: 'ACTIVE EXECUTION CHANNELS',
            value: '4 MODULES',
            desc: 'Fully modular trade adapters',
            color: 'from-blue-500/20 to-transparent'
          }
        ].map((item, index) => (
          <div key={index} className="bg-slate-950/70 backdrop-blur-md border border-slate-800/80 p-5 rounded-xl space-y-2 relative group overflow-hidden shadow-xl hover:border-slate-700 transition-all">
            <div className={`absolute inset-0 bg-gradient-to-br ${item.color} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />
            <div className="absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <p className="font-mono text-[9px] tracking-wider text-slate-400 font-medium">{item.label}</p>
            <p className="font-sans font-extrabold text-xl sm:text-2xl text-slate-100 tracking-tight">{item.value}</p>
            <p className="font-sans text-[10px] text-slate-400 leading-snug">{item.desc}</p>
          </div>
        ))}
      </div>

      {/* INTERACTIVE DEFI MASTERCLASS (SLIDES IN HOMEPAGE) */}
      <div className="border border-slate-800/80 bg-slate-950/70 backdrop-blur-md rounded-2xl p-1 sm:p-2 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />
        <DeFiSlides />
      </div>

      {/* CORE UTILITY SEGMENTS */}
      <div className="space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <h2 className="text-xl sm:text-2xl font-bold font-sans text-slate-100 tracking-tight">
            Institutional Capital Infrastructure
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 font-sans leading-relaxed">
            Oskayi acts as a trustless smart router, wrapping multiple financial operations within a single, secure EVM execution frame.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {[
            {
              title: 'Multi-Pool Flash Liquidity Providers',
              desc: 'Direct integrations with Aave V3, Balancer Vaults, and ERC3156 lender standards. Adapters are built with dynamic upgrade patterns to swap pools on the fly.',
              icon: Layers,
              list: ['Aave V3 (0.09% fee)', 'Balancer Vaults (0.01% fee)', 'ERC3156 Lenders (0% fee)']
            },
            {
              title: 'Strict Profitability Gatekeepers',
              desc: 'Transactions calculate precise outcomes prior to execution. If net yields cannot cover flash loan rates, gas costs, and platform fees, the platform automatically triggers an on-chain abort.',
              icon: Shield,
              list: ['Automated revert protection', 'Slippage guard thresholds', 'EVM simulation filters']
            }
          ].map((card, i) => {
            const Icon = card.icon;
            return (
              <div key={i} className="bg-slate-950/40 border border-slate-850 p-6 rounded-xl space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="h-8 w-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="font-sans font-bold text-sm text-slate-100">{card.title}</h3>
                </div>
                <p className="font-sans text-xs text-slate-400 leading-relaxed">{card.desc}</p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-900 font-mono text-[10px] text-slate-400">
                  {card.list.map((item, idx) => (
                    <li key={idx} className="flex items-center space-x-1.5">
                      <span className="h-1 w-1 rounded-full bg-amber-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>

      {/* HOW IT WORKS / TRANSACTION FLOW */}
      <div className="bg-slate-950/80 border border-slate-800 p-6 sm:p-8 rounded-xl space-y-8">
        <div className="space-y-2">
          <h3 className="font-sans font-bold text-base text-slate-100">Atomic Execution Timeline</h3>
          <p className="font-sans text-xs text-slate-400 leading-relaxed">
            Every operation happens within a single EVM transaction. If repayment fails or is unprofitable, the blockchain state reverses completely, protecting capital.
          </p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 relative">
          {[
            { step: '01', title: 'Initiate Loan', desc: 'Secure millions in USDC/WETH/DAI from flash providers.' },
            { step: '02', title: 'Execute strategy', desc: 'Arbitrage pools, liquidate collateral, or migrate rate structures.' },
            { step: '03', title: 'Safety Verification', desc: 'Verify Net Profit > Loan Fee + Gas Cost + Platform Fee.' },
            { step: '04', title: 'Settle & Distribute', desc: 'Repay flash loan, secure profits, and award platform shares.' }
          ].map((item, idx) => (
            <div key={idx} className="space-y-3 relative">
              {idx < 3 && (
                <div className="hidden md:block absolute top-6 right-[-20%] w-[40%] h-[1px] border-t border-dashed border-slate-800" />
              )}
              <div className="h-9 w-9 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center font-mono text-xs font-bold text-amber-500">
                {item.step}
              </div>
              <h4 className="font-sans font-bold text-xs text-slate-200">{item.title}</h4>
              <p className="font-sans text-[11px] text-slate-400 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* SECURITY MEMO CARD */}
      <div className="bg-slate-900/30 border border-amber-500/10 p-6 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-mono text-[9px] uppercase tracking-wider text-amber-500 font-bold">Institutional Risk Advisory</p>
          <p className="font-sans text-xs text-slate-400 max-w-3xl leading-relaxed">
            Oskayi Instant Capital <strong className="text-slate-200 font-medium">never promises, assures, or guarantees profits</strong>. 
            On-chain liquidity, gas parameters, and competitive routing fluctuate in real-time. 
            All simulated transaction outputs are for mathematical study and contract optimization purposes.
          </p>
        </div>
        <button
          onClick={() => setActiveTab('strategies')}
          className="flex items-center space-x-1.5 font-sans text-xs text-amber-500 font-bold hover:text-amber-400 transition-all cursor-pointer whitespace-nowrap self-end md:self-auto"
        >
          <span>Open Live Strategy Builder</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

    </div>
  );
}
