import React, { useState } from 'react';
import { testingSuites, terminalOutputs } from '../data/testingData';
import { Play, Terminal, CheckCircle2, Cpu, ShieldCheck, FileCode, BarChart, RefreshCw } from 'lucide-react';

export default function TestingSuite() {
  const [activeSuiteType, setActiveSuiteType] = useState<'Foundry' | 'Hardhat'>('Foundry');
  const [selectedTestCaseId, setSelectedTestCaseId] = useState<string>('test-01');
  
  // Execution Simulation states
  const [runningTests, setRunningTests] = useState<boolean>(false);
  const [terminalLog, setTerminalLog] = useState<string>('');
  
  const activeSuiteCases = testingSuites.filter(tc => 
    activeSuiteType === 'Foundry' 
      ? ['Foundry', 'Security', 'Mainnet Fork', 'Gas Optimization'].includes(tc.suite)
      : ['Hardhat', 'Security'].includes(tc.suite)
  );

  const selectedTestCase = testingSuites.find(tc => tc.id === selectedTestCaseId) || activeSuiteCases[0];

  const handleRunTests = () => {
    setRunningTests(true);
    setTerminalLog("Compiling sources in workspace...\nAnalyzing dependency structures...\nRunning active test assertions...\n");
    
    setTimeout(() => {
      setTerminalLog(terminalOutputs[activeSuiteType]);
      setRunningTests(false);
    }, 1500);
  };

  return (
    <div className="grid lg:grid-cols-4 gap-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      
      {/* LEFT COLUMN: LIST OF TESTS */}
      <div className="space-y-6">
        <div>
          <h3 className="font-sans font-bold text-sm text-slate-200 uppercase tracking-wider">Test Suite Selection</h3>
          <p className="font-sans text-[10px] text-slate-500">Pick a framework runner standard.</p>
        </div>

        {/* Toggle between Foundry / Hardhat */}
        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800">
          {(['Foundry', 'Hardhat'] as const).map((suite) => (
            <button
              key={suite}
              onClick={() => {
                setActiveSuiteType(suite);
                setTerminalLog('');
                // Default pick
                if (suite === 'Foundry') setSelectedTestCaseId('test-01');
                else setSelectedTestCaseId('test-05');
              }}
              className={`flex-1 py-1.5 rounded font-sans text-xs font-bold transition-all cursor-pointer ${
                activeSuiteType === suite
                  ? 'bg-slate-800 text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {suite === 'Foundry' ? 'Foundry (Forge)' : 'Hardhat (Ethers)'}
            </button>
          ))}
        </div>

        {/* Test List */}
        <div className="space-y-1 bg-slate-950/40 p-2.5 rounded-lg border border-slate-900 font-mono text-[11px] text-slate-400 max-h-[300px] overflow-y-auto">
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pb-1 border-b border-slate-900 mb-2">Test Assertions</p>
          {activeSuiteCases.map((tc) => (
            <button
              key={tc.id}
              onClick={() => setSelectedTestCaseId(tc.id)}
              className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between transition-colors cursor-pointer ${
                selectedTestCaseId === tc.id
                  ? 'bg-amber-500/10 text-amber-500 font-semibold'
                  : 'hover:bg-slate-900/50 hover:text-slate-200'
              }`}
            >
              <span className="truncate">{tc.name}</span>
              <span className="text-[9px] text-slate-500 uppercase">{tc.suite}</span>
            </button>
          ))}
        </div>

        {/* COVERAGE COUNTER */}
        <div className="bg-slate-950/60 border border-slate-900 p-4 rounded-xl space-y-2">
          <div className="flex justify-between items-center text-xs">
            <span className="font-sans font-bold text-slate-300">Target Coverage</span>
            <span className="font-mono font-bold text-emerald-400">97.8%</span>
          </div>
          <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
            <div className="h-full bg-emerald-500 rounded-full" style={{ width: '97.8%' }} />
          </div>
          <span className="font-mono text-[9px] text-slate-500 uppercase">Requirement threshold: 95%+</span>
        </div>
      </div>

      {/* MID & RIGHT COLUMN: TEST DISPLAY & TERMINAL OUTPUT */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* TEST DETAILS & ACTION HEADER */}
        <div className="bg-slate-950/80 border border-slate-855 p-5 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h3 className="font-sans font-bold text-sm text-slate-200">{selectedTestCase.name}</h3>
            </div>
            <p className="font-sans text-xs text-slate-400 leading-normal">{selectedTestCase.description}</p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end border-t sm:border-t-0 pt-2 sm:pt-0 border-slate-900">
            <div className="text-left sm:text-right font-mono text-[10px]">
              <span className="text-slate-500 uppercase block">Expected Gas</span>
              <span className="text-emerald-400 font-bold">{selectedTestCase.gasUsed}</span>
            </div>

            <button
              onClick={handleRunTests}
              disabled={runningTests}
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-sans text-xs font-bold rounded-lg flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
            >
              {runningTests ? (
                <RefreshCw className="h-4 w-4 animate-spin text-slate-950" />
              ) : (
                <Play className="h-4 w-4 text-slate-950 fill-slate-950" />
              )}
              <span>{runningTests ? 'Running Suite...' : 'Run Test Suite'}</span>
            </button>
          </div>
        </div>

        {/* TEST ASSERTION CODE WINDOW */}
        <div className="border border-slate-850 rounded-xl overflow-hidden bg-black font-mono text-[11px]">
          <div className="bg-slate-950 px-4 py-2 border-b border-slate-900 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            Solidity Unit Assertion ({activeSuiteType} format)
          </div>
          <pre className="p-4 text-slate-300 overflow-x-auto max-h-56">
            <code>
              {selectedTestCase.codeSnippet}
            </code>
          </pre>
        </div>

        {/* INTERACTIVE TERMINAL LOGGER */}
        <div className="border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col bg-slate-950">
          <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 text-[10px] font-mono font-bold text-slate-400 flex items-center justify-between">
            <span className="flex items-center space-x-2">
              <Terminal className="h-3.5 w-3.5 text-slate-400" />
              <span>Dev Testing Terminal Logger</span>
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>

          <div className="p-4 bg-black/90 font-mono text-[10px] text-slate-400 h-64 overflow-y-auto whitespace-pre-wrap select-text">
            {terminalLog ? (
              terminalLog
            ) : (
              <span className="text-slate-600">Terminal idle. Click "Run Test Suite" to simulate compilations, gas diagnostics, and mainnet fork executions...</span>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
