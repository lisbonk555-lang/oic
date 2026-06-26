import React, { useState } from 'react';
import { solidityContracts } from '../data/contractsCode';
import { Code, Copy, Check, Sparkles, Terminal, FileCode, Cpu, ShieldCheck } from 'lucide-react';

export default function ContractExplorer() {
  const [selectedContractKey, setSelectedContractKey] = useState<string>('FlashLoanManager');
  const [copied, setCopied] = useState<boolean>(false);
  
  // AI Explainer State
  const [explaining, setExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<string>('');

  const activeContract = solidityContracts[selectedContractKey];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeContract.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAuditContract = async () => {
    setExplaining(true);
    setExplanation('');
    try {
      const res = await fetch('/api/gemini/explain-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          codeFile: activeContract.code,
          strategyType: activeContract.title
        })
      });
      const data = await res.json();
      if (data.success) {
        setExplanation(data.text);
      } else {
        setExplanation("Error retrieving Solidity audit. Verify Gemini key settings.");
      }
    } catch (err) {
      console.error(err);
      setExplanation("Network error communicating with Solidity compiler analyzer.");
    } finally {
      setExplaining(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-4 gap-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* LEFT COLUMN: FILE TREE LIST */}
      <div className="space-y-4">
        <div>
          <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-wider">Repository Source Tree</h3>
          <p className="font-sans text-[10px] text-slate-500">Select files to inspect compiler attributes.</p>
        </div>

        <div className="space-y-1 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900 font-mono text-[11px] text-slate-400">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pb-1 border-b border-slate-900 mb-2">contracts/</p>
          {Object.keys(solidityContracts).map((key) => {
            const item = solidityContracts[key];
            return (
              <button
                key={key}
                onClick={() => {
                  setSelectedContractKey(key);
                  setExplanation('');
                }}
                className={`w-full text-left px-2.5 py-1.5 rounded flex items-center space-x-2 transition-colors cursor-pointer ${
                  selectedContractKey === key
                    ? 'bg-amber-500/10 text-amber-500 font-semibold'
                    : 'hover:bg-slate-900/50 hover:text-slate-200'
                }`}
              >
                <FileCode className="h-3.5 w-3.5 text-slate-500" />
                <span className="truncate">{item.filename}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* MIDDLE & RIGHT: CODE VIEWER & AUDIT PANEL */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* FILE DETAILS HEADER */}
        <div className="bg-slate-950/80 border border-slate-855 p-5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <Code className="h-5 w-5 text-amber-500" />
              <h2 className="text-sm font-sans font-bold text-slate-200">{activeContract.title} ({activeContract.filename})</h2>
            </div>
            <p className="font-sans text-xs text-slate-400 leading-normal max-w-xl">{activeContract.description}</p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-900">
            <div className="text-left sm:text-right font-mono text-[10px]">
              <span className="text-slate-500 uppercase block">Est. Deployment gas</span>
              <span className="text-amber-500 font-bold">{activeContract.gasEstimate}</span>
            </div>

            <button
              onClick={handleCopyCode}
              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 text-slate-300 border border-slate-800 rounded font-sans text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Source</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* CODE WINDOW */}
        <div className="relative border border-slate-850 rounded-xl overflow-hidden shadow-lg bg-black font-mono text-[11px] leading-relaxed select-text">
          <div className="bg-slate-950 px-4 py-2 border-b border-slate-900 text-[10px] text-slate-500 uppercase tracking-widest font-bold flex justify-between items-center">
            <span>Solidity 0.8.24 (Cancun upgrade compliant)</span>
            <span className="flex items-center space-x-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-400">Verified compiler target</span>
            </span>
          </div>

          <pre className="p-4 overflow-x-auto text-slate-300 max-h-[420px] overflow-y-auto">
            <code>
              {activeContract.code}
            </code>
          </pre>
        </div>

        {/* COMPILER AUDIT ADVISOR (GEMINI) */}
        <div className="bg-gradient-to-br from-slate-950 to-slate-900 border border-amber-500/15 p-6 rounded-xl space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2">
                <Sparkles className="h-4 w-4 text-amber-400" />
                <h3 className="font-sans font-bold text-xs uppercase tracking-wider text-slate-200">AI Compiler Guard & Security Audit</h3>
              </div>
              <p className="font-sans text-[11px] text-slate-400">Run a static audit on the active smart contract structure using Gemini model analysis.</p>
            </div>

            <button
              onClick={handleAuditContract}
              disabled={explaining}
              className="w-full sm:w-auto px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:bg-slate-800 text-slate-950 font-sans text-xs font-bold rounded-lg flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              <span>{explaining ? 'Running Audit...' : 'Audit Contract'}</span>
            </button>
          </div>

          {explaining && (
            <div className="text-center py-6 font-mono text-xs text-slate-400 flex items-center justify-center space-x-2">
              <Terminal className="h-4 w-4 animate-spin text-amber-500" />
              <span>Analyzing reentrancy profiles, gas optimizations, and storage allocation...</span>
            </div>
          )}

          {explanation && (
            <div className="p-4 bg-slate-950 border border-slate-850 rounded-lg text-slate-300 font-sans text-xs leading-relaxed max-h-80 overflow-y-auto space-y-2 whitespace-pre-line">
              {explanation}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
