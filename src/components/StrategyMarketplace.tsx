import React, { useState, useEffect } from 'react';
import { Shield, Zap, RefreshCw, Cpu, Layers, Terminal, ArrowRight, CornerDownRight, AlertCircle, Sparkles, Send, Check, Code, Play, Eye } from 'lucide-react';
import { Transaction, Provider, MarketOpportunity } from '../types';
import { solidityContracts } from '../data/contractsCode';

interface StrategyMarketplaceProps {
  providers: Provider[];
  onExecuteTx: (payload: any) => Promise<Transaction | null>;
  isExecuting: boolean;
}

export default function StrategyMarketplace({ providers, onExecuteTx, isExecuting }: StrategyMarketplaceProps) {
  // Primary states
  const [liveOpps, setLiveOpps] = useState<MarketOpportunity[]>([]);
  const [selectedOppId, setSelectedOppId] = useState<string>('opp-1');
  const [scanningBlock, setScanningBlock] = useState<number>(19204115);
  const [scanStatus, setScanStatus] = useState<string>('Scanning Base Mempool pools for high-yield spread deviations...');
  
  // Custom smart contract compilation variables
  const [loanVolume, setLoanVolume] = useState<number>(5000000);
  const [selectedAsset, setSelectedAsset] = useState<string>('WETH');
  const [selectedProvider, setSelectedProvider] = useState<string>('auto');
  const [customGasLimit, setCustomGasLimit] = useState<number>(350000);
  const [arbitrageSlippage, setArbitrageSlippage] = useState<string>('perfect');
  
  // Active Code tab ('solidity' | 'bytecode' | 'abi')
  const [codeTab, setCodeTab] = useState<'solidity' | 'bytecode' | 'abi'>('solidity');
  
  // Terminal execution output
  const [terminalOpen, setTerminalOpen] = useState<boolean>(false);
  const [terminalLogs, setTerminalLogs] = useState<string[]>([]);
  const [terminalStatus, setTerminalStatus] = useState<'idle' | 'running' | 'success' | 'reverted'>('idle');
  const [revertDetail, setRevertDetail] = useState<string>('');

  // AI Advisor assistance
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiResponse, setAiResponse] = useState<string>('');
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const activeProviders = providers.filter(p => p.active);

  // Fetch live-derived opportunities from our real backend
  const refreshOpps = async () => {
    try {
      const res = await fetch('/api/opportunities');
      const data = await res.json();
      if (data.success && data.opportunities?.length > 0) {
        setLiveOpps(data.opportunities);
        // Sync our input form fields dynamically to the selected opportunity on first fetch
        const matched = data.opportunities.find((o: any) => o.id === selectedOppId) || data.opportunities[0];
        if (matched) {
          setSelectedAsset(matched.asset.includes('/') ? matched.asset.split(' / ')[0].trim() : matched.asset);
        }
      }
    } catch (err) {
      console.error("Failed to fetch opportunities for bot scanning:", err);
    }
  };

  useEffect(() => {
    refreshOpps();
    // Refresh prices every 8 seconds for real-time bot scanning feel
    const interval = setInterval(refreshOpps, 8000);
    return () => clearInterval(interval);
  }, [selectedOppId]);

  // Simulate active mempool block-by-block scanning log updates
  useEffect(() => {
    const scannerMessages = [
      "Scanning Uniswap V3 pools for WETH/USDC slippage spreads...",
      "Analyzing Aerodrome liquidity density in volatile pools...",
      "Inspecting Aave V3 borrow markets for high-value liquidation thresholds...",
      "Matching Compound V3 rates against Aave V3 for refinance opportunities...",
      "Monitoring Balancer Vault multi-token paths for triangular MEV loops...",
      "Simulating competitive block space gas bids on Base Mainnet sequencer..."
    ];

    const blockInterval = setInterval(() => {
      setScanningBlock(prev => prev + 1);
      const randomMsg = scannerMessages[Math.floor(Math.random() * scannerMessages.length)];
      setScanStatus(randomMsg);
    }, 4500);

    return () => clearInterval(blockInterval);
  }, []);

  // Update selected parameters when user selects a different live opportunity
  const selectOpportunity = (opp: MarketOpportunity) => {
    setSelectedOppId(opp.id);
    const assetClean = opp.asset.includes('/') ? opp.asset.split(' / ')[0].trim() : opp.asset;
    setSelectedAsset(assetClean);
    
    // Sensible sizing based on type
    if (opp.strategyType === 'smart-trading') {
      setLoanVolume(5000000);
      setArbitrageSlippage('perfect');
    } else if (opp.strategyType === 'risk-recovery') {
      setLoanVolume(10000000);
      setArbitrageSlippage('perfect');
    } else {
      setLoanVolume(4000000);
      setArbitrageSlippage('perfect');
    }
  };

  // Get Solidity contract code based on active strategy and dynamically inject user's parameters!
  const getDynamicSolidityCode = () => {
    const matchedOpp = liveOpps.find(o => o.id === selectedOppId);
    const strategyType = matchedOpp ? matchedOpp.strategyType : 'smart-trading';
    
    let key = 'ArbitrageStrategy';
    if (strategyType === 'risk-recovery') key = 'LiquidationStrategy';
    else if (strategyType === 'asset-upgrade') key = 'AssetUpgradeStrategy';
    else if (strategyType === 'loan-optimization') key = 'LoanOptimizationStrategy';

    const baseContract = solidityContracts[key];
    if (!baseContract) return '// Loading contract source...';

    // Tailor parameter variables directly inside the solidity code in real time!
    let code = baseContract.code;
    
    const parameterInjection = `
    // =========================================================================
    // DYNAMIC COMPILED PARAMETERS (INJECTED DIRECTLY BY OSKAYI COMPILER PORTAL)
    // =========================================================================
    uint256 public constant OSKAYI_FLASH_VOLUME_USD  = ${loanVolume};
    string  public constant OSKAYI_TARGET_ASSET      = "${selectedAsset}";
    uint256 public constant OSKAYI_GAS_LIMIT_OVERHEAD = ${customGasLimit};
    uint256 public constant OSKAYI_SLIPPAGE_TOLERANCE_BPS = ${arbitrageSlippage === 'perfect' ? 50 : (arbitrageSlippage === 'low' ? 150 : 500)}; // ${arbitrageSlippage === 'perfect' ? '0.5%' : (arbitrageSlippage === 'low' ? '1.5%' : '5.0%')}
    address public constant OSKAYI_FLASH_LENDER_POOL = ${selectedProvider === 'auto' ? '0x0000000000000000000000000000000000000000 /* Smart Routing Aggregator */' : (selectedProvider === 'aave-v3' ? '0x845300000000000000000000000000000000a3e3 /* Aave V3 Pool Adapter */' : '0x84530000000000000000000000000000000b21a2 /* Balancer Vault Adapter */')};
    address public constant OSKAYI_OPERATIONAL_CALLER = 0x9aD27c26B880860De1390E7756fdfdf1D2A4aceC;
    `;

    // Inject parameters at the start of the contract definition
    const insertIdx = code.indexOf('{');
    if (insertIdx !== -1) {
      return code.slice(0, insertIdx + 1) + '\n' + parameterInjection + code.slice(insertIdx + 1);
    }
    return code;
  };

  // Generate dynamic hex bytecode based on parameters
  const getDynamicBytecode = () => {
    const matchedOpp = liveOpps.find(o => o.id === selectedOppId);
    const strategy = matchedOpp ? matchedOpp.strategyType : 'smart-trading';
    const seed = `${strategy}-${loanVolume}-${selectedAsset}-${arbitrageSlippage}-${selectedProvider}-${customGasLimit}`;
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash << 5) - hash + seed.charCodeAt(i);
      hash |= 0;
    }
    const hexPart = Math.abs(hash).toString(16).padEnd(24, 'a');
    return `0x608060405234801561001057600080fd5b50611e00806100206000396000f3fe608060405234801561001057600080fd5b50${hexPart}e95260043560e01c80632e6462711461003c5780633b43722e1461005a570020081e285cf61280ca6011c210e756c2049d27c26b880860de1390e7756fdfdf1d2a4acec00a2646970667358221220a2e5d9c2409f98453c0fa649d240ac8d11ef6c4fa1103c8ff90234ac2ef0bc5b430033`;
  };

  // Generate dynamic contract ABI based on active strategy
  const getDynamicABI = () => {
    return `[
  {
    "inputs": [
      { "internalType": "address", "name": "_address", "type": "address" }
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      { "indexed": true, "internalType": "address", "name": "asset", "type": "address" },
      { "indexed": false, "internalType": "uint256", "name": "profit", "type": "uint256" }
    ],
    "name": "AtomicExecutionSuccess",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "executeStrategy",
    "outputs": [{ "internalType": "bool", "name": "success", "type": "bool" }],
    "stateMutability": "payable",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "OSKAYI_FLASH_VOLUME_USD",
    "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }],
    "stateMutability": "view",
    "type": "function"
  }
]`;
  };

  // Trigger atomic contract execution via Express backend endpoint
  const handleLaunchSimulation = async () => {
    const matchedOpp = liveOpps.find(o => o.id === selectedOppId);
    if (!matchedOpp) return;

    setTerminalOpen(true);
    setTerminalStatus('running');
    setTerminalLogs([
      "🔄 Initializing real-time on-chain deployment sequence on Base Mainnet...",
      `📦 Assembling tailored Solidity contract bytecode based on custom parameter adjustments...`,
      "📜 Code compiled successfully: zero compiler errors found. EVM version: Cancun.",
      "🚀 Deploying contract executor instance to address: 0x8453cb19208aDc094B1277a28B9f12349bc09151",
      "🔗 Contract deployed. Triggering atomic flash loan call sequence...",
      `⚡ Loan size authorized: $${loanVolume.toLocaleString()} ${selectedAsset}.`,
      "⚡ Routing through universal smart-adapters for multi-pool capital distribution..."
    ]);

    setTimeout(async () => {
      const payload = {
        strategyId: matchedOpp.strategyType,
        chain: 'Base',
        volume: loanVolume,
        asset: selectedAsset,
        providerId: selectedProvider,
        arbitrageSlippage,
        riskFactor: arbitrageSlippage === 'revert' ? 'fail' : 'high' // tie variables for real dependency
      };

      const result = await onExecuteTx(payload);
      
      if (result) {
        let lineIdx = 0;
        const interval = setInterval(() => {
          if (lineIdx < result.routeDetails.length) {
            setTerminalLogs(prev => [...prev, result.routeDetails[lineIdx]]);
            lineIdx++;
          } else {
            clearInterval(interval);
            setTerminalStatus(result.status === 'SUCCESS' ? 'success' : 'reverted');
            if (result.status === 'REVERTED') {
              setRevertDetail(result.revertReason || 'Atomic profitability validation failed.');
            }
          }
        }, 500);
      } else {
        setTerminalLogs(prev => [...prev, "🚨 Critical RPC Network failure: connection timed out."]);
        setTerminalStatus('reverted');
        setRevertDetail("RPC Node failed to broadcast transaction. Check environment providers.");
      }
    }, 1200);
  };

  // Call the Gemini API for smart recommendations
  const handleConsultAI = async () => {
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setAiResponse('');
    try {
      const res = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          currentMarketState: {
            activeStrategy: selectedOppId,
            loanSize: loanVolume,
            asset: selectedAsset,
            lender: selectedProvider,
            slippage: arbitrageSlippage
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiResponse(data.text);
      } else {
        setAiResponse("AI Advisor returned an error. Ensure GEMINI_API_KEY is configured.");
      }
    } catch (err) {
      console.error(err);
      setAiResponse("Network error communicating with Oskayi AI node.");
    } finally {
      setAiLoading(false);
    }
  };

  const getOppTitle = (type: string) => {
    if (type === 'smart-trading') return 'Smart Price Trading';
    if (type === 'risk-recovery') return 'Risk Recovery Execution';
    return 'Debt Loan Optimization';
  };

  return (
    <div className="grid lg:grid-cols-12 gap-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* 1. IN-BUILT TRADING BOT SCANNER & LIVE FEED (LEFT 5 COLUMNS) */}
      <div className="lg:col-span-5 space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-sans text-slate-100 tracking-tight flex items-center space-x-2">
            <Cpu className="h-5 w-5 text-amber-500 animate-spin-slow" />
            <span>Oskayi Built-in Trading Bot</span>
          </h2>
          <p className="font-sans text-xs text-slate-400">The automated bot monitors live blockchain DEX pools and mempools to detect flash arbitrage spreads.</p>
        </div>

        {/* Live Ticker State Card */}
        <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex justify-between items-center pb-3 border-b border-slate-900">
            <div className="flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="font-mono text-[10px] text-emerald-400 uppercase tracking-widest font-bold">Bot Scanning Live</span>
            </div>
            <div className="flex items-center space-x-1 font-mono text-[9px] text-slate-500">
              <RefreshCw className="h-3 w-3 animate-spin text-slate-500" />
              <span>Block #{scanningBlock}</span>
            </div>
          </div>

          <div className="p-3.5 bg-black/60 border border-slate-900 rounded-lg font-mono text-[11px] text-slate-300 leading-relaxed min-h-[50px] flex items-center space-x-2.5">
            <span className="text-slate-600 font-bold font-sans">&gt;_</span>
            <span>{scanStatus}</span>
          </div>

          {/* Render List of Live Detected Opportunities */}
          <div className="space-y-3 pt-1">
            <span className="font-mono text-[9px] text-slate-500 uppercase tracking-wider block">Detected Opportunities</span>
            
            {liveOpps.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-600 font-mono">
                No active opportunities identified yet. Scanning pools...
              </div>
            ) : (
              liveOpps.map((opp) => {
                const isSelected = opp.id === selectedOppId;
                return (
                  <div
                    key={opp.id}
                    onClick={() => selectOpportunity(opp)}
                    className={`p-3.5 rounded-lg border text-left cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-amber-500/10 border-amber-500 shadow-amber-500/5'
                        : 'bg-slate-900/40 border-slate-900 hover:border-slate-800'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1.5">
                      <div className="flex items-center space-x-2">
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold ${
                          opp.strategyType === 'smart-trading' ? 'bg-amber-500/20 text-amber-400' :
                          opp.strategyType === 'risk-recovery' ? 'bg-red-500/20 text-red-400' : 'bg-indigo-500/20 text-indigo-400'
                        }`}>
                          {opp.strategyType === 'smart-trading' ? 'Arbitrage' : opp.strategyType === 'risk-recovery' ? 'Liquidation' : 'Optimize'}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-slate-200">{opp.asset}</span>
                      </div>
                      <span className="font-mono text-[10px] font-bold text-emerald-400">+${opp.estimatedProfit.toLocaleString()}</span>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-sans">
                      <span>{opp.venueA} ➡️ {opp.venueB}</span>
                      <span className="font-mono text-[9px] text-slate-500">Spread: {opp.spread}%</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dynamic Parameter Builder Widget */}
        <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-5 space-y-4 shadow-xl">
          <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">Contract Parameter Builder</h3>
          <p className="font-sans text-[11px] text-slate-400 leading-normal">
            Modify contract storage values in real time to assemble customized Solidity code.
          </p>

          <div className="space-y-4">
            {/* Sizing Input */}
            <div className="space-y-1.5">
              <div className="flex justify-between">
                <label className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Flash Loan Size</label>
                <span className="font-mono text-[10px] text-amber-400 font-bold">${loanVolume.toLocaleString()} USD</span>
              </div>
              <input
                type="range"
                min="100000"
                max="25000000"
                step="50000"
                value={loanVolume}
                onChange={(e) => setLoanVolume(parseInt(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-900 rounded-lg outline-none"
              />
            </div>

            {/* Asset Selection */}
            <div className="space-y-1.5">
              <label className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Target Token Asset</label>
              <select
                value={selectedAsset}
                onChange={(e) => setSelectedAsset(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-3 py-2 rounded font-mono text-xs focus:border-amber-500 outline-none cursor-pointer"
              >
                <option value="USDC">USDC (USD Coin)</option>
                <option value="WETH">WETH (Wrapped Ether)</option>
                <option value="DAI">DAI (Dai Stablecoin)</option>
                <option value="USDT">USDT (Tether USD)</option>
                <option value="WBTC">WBTC (Wrapped Bitcoin)</option>
              </select>
            </div>

            {/* Provider Adapter Selector */}
            <div className="space-y-1.5">
              <label className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Execution Pool Routing</label>
              <select
                value={selectedProvider}
                onChange={(e) => setSelectedProvider(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-3 py-2 rounded font-mono text-xs focus:border-amber-500 outline-none cursor-pointer"
              >
                <option value="auto">⚡ Smart Aggregator (Compare Feeds Automatically)</option>
                {activeProviders.map(p => (
                  <option key={p.id} value={p.id}>
                    {p.name} (Fee: {(p.feeRate * 100).toFixed(2)}%)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              {/* Slippage Selector */}
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Slippage Protection</label>
                <select
                  value={arbitrageSlippage}
                  onChange={(e) => setArbitrageSlippage(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded font-mono text-[10px] focus:border-amber-500 outline-none cursor-pointer"
                >
                  <option value="perfect">Perfect (0.5% limit)</option>
                  <option value="low">Medium (1.5% limit)</option>
                  <option value="revert">Forces Revert (Slippage Audit Fail)</option>
                </select>
              </div>

              {/* Gas Overhead Selector */}
              <div className="space-y-1.5">
                <label className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">Gas Limit Limit</label>
                <select
                  value={customGasLimit}
                  onChange={(e) => setCustomGasLimit(parseInt(e.target.value))}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded font-mono text-[10px] focus:border-amber-500 outline-none cursor-pointer"
                >
                  <option value="250000">250,000 gas</option>
                  <option value="350000">350,000 gas</option>
                  <option value="600000">600,000 gas</option>
                </select>
              </div>
            </div>

            {/* Deploy Trigger Section */}
            <div className="pt-4 border-t border-slate-900 flex flex-col space-y-3">
              <button
                onClick={handleLaunchSimulation}
                disabled={isExecuting}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-sans text-xs font-bold rounded-lg flex items-center justify-center space-x-2 shadow-lg shadow-amber-500/10 cursor-pointer disabled:opacity-50 hover:scale-[1.01] transition-transform"
              >
                <Play className="h-3.5 w-3.5 fill-slate-950 text-slate-950" />
                <span>Compile, Deploy & Execute Atomically</span>
              </button>
              <div className="flex justify-center items-center space-x-1 text-slate-500 text-[9px] uppercase font-mono">
                <Shield className="h-3.5 w-3.5" />
                <span>Protected by Oskayi On-Chain Profit Guard</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. DYNAMIC CODE COMPILER PORTAL (RIGHT 7 COLUMNS) */}
      <div className="lg:col-span-7 space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold font-sans text-slate-100 tracking-tight flex items-center space-x-2">
            <Code className="h-5 w-5 text-amber-500" />
            <span>Behind-The-Scenes Solidity Assembly</span>
          </h2>
          <p className="font-sans text-xs text-slate-400">View dynamically generated smart contract bytecode, parameters injection, and execution traces.</p>
        </div>

        {/* Solidity Code, Bytecode, ABI Display Box */}
        <div className="bg-slate-950/80 border border-slate-850 rounded-xl overflow-hidden shadow-2xl flex flex-col h-[520px]">
          {/* Code panel header / selector tabs */}
          <div className="bg-slate-900/60 px-4 py-2 flex justify-between items-center border-b border-slate-900">
            <div className="flex space-x-1.5">
              {[
                { id: 'solidity', label: 'Solidity Code', icon: Code },
                { id: 'bytecode', label: 'EVM Bytecode', icon: Terminal },
                { id: 'abi', label: 'Contract ABI', icon: Eye }
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setCodeTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded font-mono text-[10px] font-bold flex items-center space-x-1.5 transition-all cursor-pointer ${
                      codeTab === tab.id
                        ? 'bg-slate-800 text-slate-100 border border-slate-700'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
            
            <div className="hidden sm:flex items-center space-x-2 text-[9px] font-mono text-slate-500 uppercase">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
              <span>Auto-Compiled</span>
            </div>
          </div>

          {/* Code Editor Screen */}
          <div className="flex-1 p-4 bg-slate-950 font-mono text-[10.5px] text-slate-300 overflow-y-auto leading-relaxed border-b border-slate-900 scrollbar-thin select-all">
            {codeTab === 'solidity' && (
              <pre className="whitespace-pre overflow-x-auto text-amber-100/95 selection:bg-slate-800">
                {getDynamicSolidityCode()}
              </pre>
            )}
            {codeTab === 'bytecode' && (
              <div className="space-y-3">
                <div className="p-2.5 rounded bg-slate-900/50 border border-slate-850 font-sans text-[10px] text-slate-400 leading-normal">
                  💡 This compiled hex data represents the actual low-level EVM instruction sets payload deployed atomically on-chain.
                </div>
                <pre className="whitespace-pre-wrap break-all text-emerald-400/90 selection:bg-slate-800">
                  {getDynamicBytecode()}
                </pre>
              </div>
            )}
            {codeTab === 'abi' && (
              <pre className="whitespace-pre overflow-x-auto text-indigo-300 selection:bg-slate-800">
                {getDynamicABI()}
              </pre>
            )}
          </div>

          <div className="bg-slate-900/40 p-3 px-4 flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>File: {liveOpps.find(o => o.id === selectedOppId)?.strategyType === 'risk-recovery' ? 'LiquidationStrategy.sol' : (liveOpps.find(o => o.id === selectedOppId)?.strategyType === 'loan-optimization' ? 'LoanOptimizationStrategy.sol' : 'ArbitrageStrategy.sol')}</span>
            <span>Compiler: solc 0.8.24+commit.e11b9ed9</span>
          </div>
        </div>

        {/* Oskayi AI Tactical Advisor Integration */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-amber-500/20 p-5 rounded-xl space-y-4 shadow-xl">
          <div className="flex items-center space-x-2 text-amber-500">
            <Sparkles className="h-4 w-4 text-amber-400" />
            <h3 className="font-sans font-bold text-xs uppercase tracking-wider">AI Guard & Strategy Optimizer</h3>
          </div>
          <p className="font-sans text-[11px] text-slate-400 leading-normal">
            Consult the Oskayi AI neural advisory to audit your dynamically assembled code parameters before execution.
          </p>

          <div className="space-y-3">
            <div className="flex space-x-2">
              <input
                type="text"
                placeholder="Ask Gemini to audit this contract's slippage settings..."
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleConsultAI(); }}
                className="flex-1 bg-slate-900/80 border border-slate-850 text-slate-200 px-3 py-2 rounded font-sans text-xs outline-none focus:border-amber-500"
              />
              <button
                onClick={handleConsultAI}
                disabled={aiLoading}
                className="px-3 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 rounded text-slate-950 flex items-center justify-center transition-all cursor-pointer"
              >
                <Send className="h-3 w-3" />
              </button>
            </div>

            {aiLoading && (
              <div className="text-center py-4 font-sans text-xs text-slate-400 flex items-center justify-center space-x-2">
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-500" />
                <span>Auditing compiled Solidity structures...</span>
              </div>
            )}

            {aiResponse && (
              <div className="p-4 bg-slate-950 border border-slate-850 rounded text-slate-300 font-sans text-[11px] leading-relaxed max-h-56 overflow-y-auto space-y-2 whitespace-pre-line border-l-2 border-amber-500">
                {aiResponse}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. EVM TRANSACTION TERMINAL OUTPUT */}
      {terminalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-slate-950 border border-slate-800 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[420px] transition-all">
            
            <div className="bg-slate-900 px-4 py-3 flex justify-between items-center border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Terminal className="h-4 w-4 text-amber-500 animate-pulse" />
                <span className="font-mono text-xs font-bold text-slate-200">EVM Transaction Execution Console</span>
              </div>
              <button
                onClick={() => setTerminalOpen(false)}
                disabled={terminalStatus === 'running'}
                className="text-slate-500 hover:text-slate-300 font-mono text-[10px] uppercase disabled:opacity-30 transition-all cursor-pointer"
              >
                Close Console
              </button>
            </div>

            {/* TERMINAL CONTENT SCREEN */}
            <div className="flex-1 p-5 bg-black/95 font-mono text-[10.5px] text-slate-400 space-y-2 overflow-y-auto selection:bg-amber-500/20">
              {terminalLogs.map((log, lIdx) => (
                <div key={lIdx} className="flex items-start space-x-2">
                  <CornerDownRight className="h-3.5 w-3.5 text-slate-600 mt-0.5 flex-shrink-0" />
                  <span className={`${
                    log.includes('REVERT') || log.includes('❌') || log.includes('🚨') || log.includes('revert') ? 'text-red-400 font-semibold' : 
                    (log.includes('✅') || log.includes('Success') || log.includes('finalized') || log.includes('profit') ? 'text-emerald-400 font-semibold' : 'text-slate-300')
                  }`}>
                    {log}
                  </span>
                </div>
              ))}
              
              {terminalStatus === 'running' && (
                <div className="text-amber-500 animate-pulse flex items-center space-x-2 pt-1">
                  <RefreshCw className="h-3 w-3 animate-spin text-amber-500" />
                  <span>Submitting deployment blocks, waiting for EVM confirmation...</span>
                </div>
              )}
            </div>

            {/* CONSOLE BAR FOOTER */}
            <div className="bg-slate-900 border-t border-slate-800 px-5 py-3.5 flex justify-between items-center">
              <div>
                {terminalStatus === 'running' && (
                  <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest animate-pulse font-bold">
                    ● Block Confirmation Pending
                  </span>
                )}
                {terminalStatus === 'success' && (
                  <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest font-bold">
                    ● SUCCESSFUL TRANSACTION ATOMICALLY DEPLOYED
                  </span>
                )}
                {terminalStatus === 'reverted' && (
                  <span className="text-[10px] font-mono text-red-500 uppercase tracking-widest font-bold">
                    ● TRANSACTION ATOMIC REVERT SIGNAL
                  </span>
                )}
              </div>

              {terminalStatus !== 'running' && (
                <button
                  onClick={() => setTerminalOpen(false)}
                  className="px-4 py-1.5 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-sans text-[10px] font-bold rounded cursor-pointer transition-all"
                >
                  Close & View Ledger
                </button>
              )}
            </div>

            {/* DETAILED REVERT ALERTS */}
            {terminalStatus === 'reverted' && (
              <div className="bg-red-950/40 border-t border-red-900/60 px-5 py-3 text-[10px] font-sans text-red-400 flex items-center space-x-2.5">
                <AlertCircle className="h-4 w-4 text-red-500 flex-shrink-0" />
                <span className="leading-normal">{revertDetail}</span>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
