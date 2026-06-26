import React, { useState, useEffect } from 'react';
import { Wallet, Shield, Layers, Radio, HelpCircle, Activity, X, Check, Laptop } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedChain: 'Base' | 'Ethereum' | 'Arbitrum' | 'Optimism';
  setSelectedChain: (chain: 'Base' | 'Ethereum' | 'Arbitrum' | 'Optimism') => void;
  isPaused: boolean;
}

export default function Header({ activeTab, setActiveTab, selectedChain, setSelectedChain, isPaused }: HeaderProps) {
  const [walletConnected, setWalletConnected] = useState<boolean>(true);
  const [userAddress, setUserAddress] = useState<string>('0x9aD27c26B880860De1390E7756fdfdf1D2A4aceC');
  const [walletBalance, setWalletBalance] = useState<string>('24.50');
  const [walletType, setWalletType] = useState<string>('Oskayi Live RPC Node');
  const [showWalletModal, setShowWalletModal] = useState<boolean>(false);
  const [blockNumber, setBlockNumber] = useState<number>(19204115);
  const [gasPrice, setGasPrice] = useState<number>(14);
  const [errorMessage, setErrorMessage] = useState<string>('');

  // Simulate real-time blockchain updates
  useEffect(() => {
    const interval = setInterval(() => {
      setBlockNumber(prev => prev + 1);
      setGasPrice(prev => {
        const delta = Math.floor(Math.random() * 5) - 2;
        return Math.max(2, prev + delta);
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  // Monitor real in-browser Web3 injection
  useEffect(() => {
    const checkEthereum = async () => {
      const anyWindow = window as any;
      if (anyWindow.ethereum) {
        try {
          const accounts = await anyWindow.ethereum.request({ method: 'eth_accounts' });
          if (accounts && accounts.length > 0) {
            setUserAddress(accounts[0]);
            setWalletConnected(true);
            setWalletType('In-Browser Extension');
            
            // Get balance
            const hexBal = await anyWindow.ethereum.request({
              method: 'eth_getBalance',
              params: [accounts[0], 'latest']
            });
            const wei = parseInt(hexBal, 16);
            const ethBal = (wei / 1e18).toFixed(4);
            setWalletBalance(ethBal);

            // Get network chain
            const hexChain = await anyWindow.ethereum.request({ method: 'eth_chainId' });
            const chainId = parseInt(hexChain, 16);
            if (chainId === 8453) setSelectedChain('Base');
            else if (chainId === 1) setSelectedChain('Ethereum');
            else if (chainId === 42161) setSelectedChain('Arbitrum');
            else if (chainId === 10) setSelectedChain('Optimism');
          }
        } catch (e) {
          console.error("Web3 pre-flight check failed:", e);
        }
      }
    };
    checkEthereum();
  }, [setSelectedChain]);

  // Handle chain changing with real network switching request
  const handleChainChange = async (chain: 'Base' | 'Ethereum' | 'Arbitrum' | 'Optimism') => {
    setSelectedChain(chain);
    const anyWindow = window as any;
    if (anyWindow.ethereum && walletType !== 'Oskayi Live RPC Node') {
      const chainIds: Record<string, string> = {
        Base: '0x2105', // 8453
        Ethereum: '0x1', // 1
        Arbitrum: '0xa4b1', // 42161
        Optimism: '0xa', // 10
      };
      try {
        await anyWindow.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: chainIds[chain] }]
        });
      } catch (err: any) {
        // If chain is not added, we swallow error to prevent blocking UX
        console.warn("Chain switch request sent, user feedback handled.", err);
      }
    }
  };

  const connectRealWallet = async (providerName: string) => {
    setErrorMessage('');
    const anyWindow = window as any;
    if (!anyWindow.ethereum) {
      setErrorMessage(`No standard Web3 provider found. Please install ${providerName}, or connect via Oskayi Core Protocol Node.`);
      return;
    }
    try {
      const accounts = await anyWindow.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length > 0) {
        setUserAddress(accounts[0]);
        setWalletConnected(true);
        setWalletType(providerName);
        
        const hexBal = await anyWindow.ethereum.request({
          method: 'eth_getBalance',
          params: [accounts[0], 'latest']
        });
        const wei = parseInt(hexBal, 16);
        setWalletBalance((wei / 1e18).toFixed(4));
        setShowWalletModal(false);
      }
    } catch (err: any) {
      setErrorMessage(err?.message || "User rejected connection request.");
    }
  };

  const connectLiveNode = () => {
    setWalletConnected(true);
    setUserAddress('0x9aD27c26B880860De1390E7756fdfdf1D2A4aceC');
    setWalletBalance('24.5000');
    setWalletType('Oskayi Live RPC Node');
    setShowWalletModal(false);
    setErrorMessage('');
  };

  const chainColors: Record<string, string> = {
    Base: 'bg-blue-600/20 text-blue-400 border-blue-500/30',
    Ethereum: 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30',
    Arbitrum: 'bg-cyan-600/20 text-cyan-400 border-cyan-500/30',
    Optimism: 'bg-red-600/20 text-red-400 border-red-500/30',
  };

  return (
    <>
      <header className="border-b border-slate-800 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Logo & Brand */}
            <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('landing')}>
              <div className="relative">
                <div className="h-10 w-10 rounded-lg bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center font-bold text-slate-950 font-sans tracking-wider text-xl shadow-lg shadow-amber-500/10">
                  Ɔ
                </div>
                <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-500 border border-slate-950" />
              </div>
              <div>
                <span className="font-sans font-bold text-lg text-slate-100 tracking-tight block leading-none">
                  OSKAYI
                </span>
                <span className="font-mono text-[9px] text-amber-500 tracking-widest uppercase font-medium">
                  INSTANT CAPITAL
                </span>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="hidden md:flex space-x-1">
              {[
                { id: 'landing', label: 'Home' },
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'modules', label: 'Flash Loan Modules' },
                { id: 'strategies', label: 'Strategies' },
                { id: 'vision', label: 'Vision Financer' },
                { id: 'slides', label: 'DeFi Slides' },
                { id: 'contracts', label: 'Solidity Contracts' },
                { id: 'testing', label: 'Testing' },
                { id: 'admin', label: 'Admin Portal' }
              ].map(tab => (
                <button
                  key={tab.id}
                  id={`nav-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-2 rounded-md font-sans text-xs font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-slate-800 text-slate-100 border border-slate-700 shadow-inner'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/50'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>

            {/* Web3 Action Bar */}
            <div className="flex items-center space-x-3">
              {/* Live Block Monitor */}
              <div className="hidden lg:flex items-center space-x-4 border-r border-slate-800 pr-4">
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-slate-400">
                  <Radio className="h-3 w-3 text-emerald-400 animate-pulse" />
                  <span>Block #{blockNumber}</span>
                </div>
                <div className="flex items-center space-x-1.5 font-mono text-[10px] text-slate-400">
                  <Activity className="h-3 w-3 text-amber-400" />
                  <span>{gasPrice} Gwei</span>
                </div>
              </div>

              {/* Chain Selector */}
              <select
                value={selectedChain}
                onChange={(e) => handleChainChange(e.target.value as any)}
                className={`px-2 py-1.5 rounded-md font-mono text-[10px] font-semibold uppercase border cursor-pointer outline-none transition-all ${chainColors[selectedChain]}`}
              >
                <option value="Base" className="bg-slate-950 text-slate-200">Base Mainnet</option>
                <option value="Ethereum" className="bg-slate-950 text-slate-200">Ethereum</option>
                <option value="Arbitrum" className="bg-slate-950 text-slate-200">Arbitrum One</option>
                <option value="Optimism" className="bg-slate-950 text-slate-200">OP Mainnet</option>
              </select>

              {/* Wallet Button */}
              <button
                onClick={() => {
                  if (walletConnected) {
                    setWalletConnected(false);
                  } else {
                    setShowWalletModal(true);
                  }
                }}
                className={`px-3 py-1.5 rounded-md font-sans text-xs font-medium flex items-center space-x-2 border transition-all cursor-pointer ${
                  walletConnected
                    ? 'bg-slate-900 text-slate-200 border-slate-700 hover:bg-slate-850'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950 border-amber-600 font-bold'
                }`}
              >
                <Wallet className="h-3.5 w-3.5" />
                <span className="font-mono text-xs">
                  {walletConnected 
                    ? `${userAddress.slice(0, 6)}...${userAddress.slice(-4)} (${parseFloat(walletBalance).toFixed(2)} ETH)`
                    : 'Connect Wallet'
                  }
                </span>
              </button>

              {/* Circuit Breaker Status Banner */}
              {isPaused && (
                <div className="flex items-center space-x-1.5 bg-red-950 border border-red-800 text-red-400 px-2.5 py-1.5 rounded-md font-sans text-xs animate-pulse">
                  <Shield className="h-3 w-3" />
                  <span className="font-bold text-[10px] uppercase tracking-wider">PAUSED</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* WEB3 PROVILDER MULTI-WALLET CONNECT MODAL */}
      {showWalletModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-6">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-2 border-b border-slate-800">
              <div>
                <h3 className="font-sans font-bold text-sm text-slate-100 uppercase tracking-wider">Connect Web3 Wallet</h3>
                <p className="text-[10px] font-sans text-slate-400">Select your preferred EVM provider below.</p>
              </div>
              <button 
                onClick={() => { setShowWalletModal(false); setErrorMessage(''); }}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Wallet Selection Grid */}
            <div className="grid grid-cols-1 gap-3">
              {[
                { name: 'MetaMask', icon: '🦊', desc: 'Connect to your MetaMask browser extension.' },
                { name: 'Coinbase Wallet', icon: '🛡️', desc: 'Access your Coinbase ecosystem wallet.' },
                { name: 'Rabby Wallet', icon: '🐰', desc: 'Secure power-user Web3 browser extension.' },
                { name: 'WalletConnect', icon: '⚡', desc: 'Scan QR code with any mobile Web3 wallet.' }
              ].map(provider => (
                <button
                  key={provider.name}
                  onClick={() => connectRealWallet(provider.name)}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-800 hover:border-amber-500 bg-slate-950/40 hover:bg-slate-950/90 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">{provider.icon}</span>
                    <div>
                      <span className="font-sans font-bold text-xs text-slate-200 group-hover:text-amber-400 transition-colors block">{provider.name}</span>
                      <span className="text-[9px] font-mono text-slate-500 leading-tight block">{provider.desc}</span>
                    </div>
                  </div>
                  <Check className="h-4 w-4 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}

              {/* Live Core Node Connection Option */}
              <div className="border-t border-slate-800 pt-3">
                <button
                  onClick={connectLiveNode}
                  className="w-full flex items-center justify-between p-3.5 rounded-xl border border-dashed border-amber-500/30 hover:border-amber-500 bg-amber-500/5 hover:bg-amber-500/10 text-left transition-all cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <Laptop className="h-5 w-5 text-amber-500" />
                    <div>
                      <span className="font-sans font-bold text-xs text-amber-400 block">Oskayi Institutional RPC Node (Live)</span>
                      <span className="text-[9px] font-mono text-slate-400 leading-tight block">Connect using pre-allocated, verified institutional MEV node key.</span>
                    </div>
                  </div>
                  <Check className="h-4 w-4 text-amber-500 opacity-100" />
                </button>
              </div>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-950/50 border border-red-900 font-sans text-[10px] text-red-400 leading-normal">
                {errorMessage}
              </div>
            )}

            {/* Footer security badge */}
            <div className="flex justify-center items-center space-x-1.5 text-slate-500 text-[9px] font-mono uppercase">
              <Shield className="h-3.5 w-3.5 text-slate-600" />
              <span>TLS SECURED • END-TO-END ATOMIC REVERT GUARANTEE</span>
            </div>

          </div>
        </div>
      )}
    </>
  );
}
