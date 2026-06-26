import React, { useState } from 'react';
import { 
  TrendingUp, 
  Shield, 
  Zap, 
  ArrowRight, 
  Sparkles, 
  Coins, 
  RefreshCw, 
  Layers, 
  Activity, 
  HelpCircle, 
  CheckCircle,
  FileText,
  AlertCircle
} from 'lucide-react';

interface ModuleDetail {
  id: string;
  name: string;
  title: string;
  tagline: string;
  icon: React.ReactNode;
  illustration: React.ReactNode;
  simpleInterpretation: string;
  howItWorksSteps: string[];
  exampleScenario: {
    capitalSize: string;
    action: string;
    profit: string;
    netBenefit: string;
  };
  soliditySnippet: string;
}

export default function FlashLoanModules() {
  const [activeModule, setActiveModule] = useState<string>('arbitrage');

  const modules: Record<string, ModuleDetail> = {
    arbitrage: {
      id: 'arbitrage',
      name: 'Smart Price Trading',
      title: 'DeFi Market Arbitrage',
      tagline: 'Capturing risk-free price differences between decentralized exchanges',
      icon: <TrendingUp className="h-5 w-5 text-amber-400" />,
      illustration: (
        <div className="border border-slate-800 rounded-xl bg-slate-950 p-5 space-y-4 font-mono text-[11px]">
          <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-850">
            <span className="text-amber-400 font-bold">1. BORROW</span>
            <span className="text-slate-400">Borrow 10,000,000 USDC from Aave V3</span>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Venue A (Aerodrome)</span>
              <span className="text-slate-200 font-bold font-sans text-xs">Buy WETH @ $3,500</span>
            </div>
            <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Venue B (Uniswap V3)</span>
              <span className="text-slate-200 font-bold font-sans text-xs">Sell WETH @ $3,514</span>
            </div>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="flex justify-between items-center bg-emerald-950/20 p-2.5 rounded border border-emerald-900/30">
            <span className="text-emerald-400 font-bold">2. EXECUTE & REPAY</span>
            <span className="text-emerald-300">Repay 10,009,000 USDC. Keep $31,000 net profit.</span>
          </div>
        </div>
      ),
      simpleInterpretation: 'Decentralized exchanges function separately, meaning prices for the exact same token can drift apart across different pools (e.g., when a massive market trade occurs). Arbitrage monitors these micro-gaps, borrows millions in secondary capital instantly, buys at the lower-priced pool, and resells at the higher-priced pool—all within 2 seconds inside a single block transaction.',
      howItWorksSteps: [
        'An off-chain analytics crawler identifies a price difference (spread) of 0.4% between Aerodrome and Uniswap V3.',
        'The execution contract borrows the flash capital (e.g., USDC) with 0% upfront capital requirements.',
        'The contract buys the discounted asset on Aerodrome, sending it directly to the next call.',
        'The contract immediately resells the asset on Uniswap V3 for a higher amount of USDC.',
        'The contract automatically pays off the loan principal and the 0.09% Aave premium.',
        'The remaining net profit is transferred directly to your secure wallet address.'
      ],
      exampleScenario: {
        capitalSize: '$15,000,000 USDC',
        action: 'Acquiring WETH on Aerodrome and instantly reselling into Uniswap V3 pool.',
        profit: '$60,000 USDC gross return',
        netBenefit: '+$46,500 USDC net yield (after loan fee and sponsored gas)'
      },
      soliditySnippet: `// 1. Buy Discounted asset on Venue A
IERC20(USDC).approve(address(AERODROME_ROUTER), loanAmount);
uint256 acquiredWeth = AERODROME_ROUTER.swapExactTokensForTokens(
    loanAmount,
    minWethExpected,
    pathA,
    address(this),
    block.timestamp
);

// 2. Sell asset at higher price on Venue B
IERC20(WETH).approve(address(UNISWAP_ROUTER), acquiredWeth);
uint256 finalUsdc = UNISWAP_ROUTER.swapExactTokensForTokens(
    acquiredWeth,
    minUsdcExpected,
    pathB,
    address(this),
    block.timestamp
);`
    },
    liquidation: {
      id: 'liquidation',
      name: 'Risk Recovery (Liquidation)',
      title: 'Collateral Liquidation & Risk Recovery',
      tagline: 'Keeping lending platforms healthy while capturing liquidator reward bounties',
      icon: <Shield className="h-5 w-5 text-emerald-400" />,
      illustration: (
        <div className="border border-slate-800 rounded-xl bg-slate-950 p-5 space-y-4 font-mono text-[11px]">
          <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-850">
            <span className="text-amber-400 font-bold">1. SCAN</span>
            <span className="text-slate-400">Spot unhealthy borrow on Aave (Health Factor: 0.94)</span>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-500/5 p-3 rounded-xl border border-red-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Repay Debt</span>
              <span className="text-red-400 font-bold font-sans text-xs">Repay $5M USDC Debt</span>
            </div>
            <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Seize Collateral</span>
              <span className="text-emerald-400 font-bold font-sans text-xs">Acquire $5.4M WETH (8% bonus)</span>
            </div>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="flex justify-between items-center bg-emerald-950/20 p-2.5 rounded border border-emerald-900/30">
            <span className="text-emerald-400 font-bold">2. REPAY LOAN & PROFIT</span>
            <span className="text-emerald-300">Repay $5.0045M flash loan. Seize +$395,500 USDC net.</span>
          </div>
        </div>
      ),
      simpleInterpretation: 'Lending platforms (like Aave or Compound) require borrowers to keep more collateral than they borrow. If market prices drop and a borrower’s Health Factor drops below 1.0, the protocol allows anyone to pay off the borrower’s debt in exchange for their collateral at an attractive discount (typically an 8% to 10% bonus). Flash loans allow us to borrow the millions needed to settle these colossal debts instantly and pocket the liquidation bounty safely.',
      howItWorksSteps: [
        'Our MEV monitoring engine flags a borrowing account with a Health Factor of 0.94 due to a rapid price drop.',
        'The system requests a flash loan of USDC equal to the borrower’s outstanding debt.',
        'The contract calls the lending pool’s liquidation module to pay off the bad debt on behalf of the borrower.',
        'The lending pool rewards our contract with the borrower’s collateral (e.g., WETH) at a guaranteed 8% discount.',
        'The contract instantly swaps the acquired WETH back into USDC on Aerodrome to satisfy the loan repayment.',
        'The original loan is repaid, and the remaining liquidation bounty is kept as protocol and user profit.'
      ],
      exampleScenario: {
        capitalSize: '$10,000,000 USDC',
        action: 'Settle unhealthy loan position to seize $10,800,000 in WETH collateral.',
        profit: '$800,000 USDC gross collateral spread',
        netBenefit: '+$781,000 USDC net yield (after loan fee and dex swapping slippage)'
      },
      soliditySnippet: `// 1. Repay distressed user debt and seize collateral
AAVE_POOL.liquidationCall(
    collateralAsset,
    debtAsset,
    userToLiquidate,
    debtToRepay,
    receiveAToken // True if we want static receipt
);

// 2. Instantly convert seized collateral (WETH) back to stable (USDC)
uint255 seizedBal = IERC20(WETH).balanceOf(address(this));
IERC20(WETH).safeApprove(address(DEX_ROUTER), seizedBal);
DEX_ROUTER.swapExactTokensForTokens(
    seizedBal,
    minExpectedStable,
    path,
    address(this),
    block.timestamp
);`
    },
    collateralswap: {
      id: 'collateralswap',
      name: 'Collateral Asset Upgrading',
      title: 'Collateral Swapping & Portfolio Optimization',
      tagline: 'Upgrading locked assets or swapping backing capital to avoid liquidation',
      icon: <Layers className="h-5 w-5 text-indigo-400" />,
      illustration: (
        <div className="border border-slate-800 rounded-xl bg-slate-950 p-5 space-y-4 font-mono text-[11px]">
          <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-850">
            <span className="text-amber-400 font-bold">1. BORROW</span>
            <span className="text-slate-400">Borrow $4,000,000 USDC to temporarily hold debt</span>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-amber-500/5 p-3 rounded-xl border border-amber-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Old Collateral</span>
              <span className="text-red-400 font-bold font-sans text-xs">Unlock Volatile WETH</span>
            </div>
            <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">New Collateral</span>
              <span className="text-emerald-400 font-bold font-sans text-xs">Deposit Stable USDC</span>
            </div>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="flex justify-between items-center bg-emerald-950/20 p-2.5 rounded border border-emerald-900/30">
            <span className="text-emerald-400 font-bold">2. REPAY & CLOSE</span>
            <span className="text-emerald-300">Position upgraded to USDC collateral without closing loan.</span>
          </div>
        </div>
      ),
      simpleInterpretation: 'If a user has a massive loan locked inside a protocol and the market begins to crash, their collateral is at risk. Traditionally, to save themselves, they would need to manually repay the loan, withdraw their collateral, swap it, and re-deposit it. Flash loans bypass this entire headache by bringing in temporary capital to pay off the debt, withdraw the original risky collateral, swap it, and re-deposit the upgraded asset—saving the position instantly.',
      howItWorksSteps: [
        'A borrower is backing a $4,000,000 debt with volatile WETH on Compound as the market starts dropping.',
        'The flash loan contract borrows $4,000,000 USDC from Aave V3.',
        'The contract deposits the borrowed USDC into Compound to temporarily collateralize and back the debt.',
        'This frees up the borrower’s locked WETH, allowing the contract to withdraw it completely.',
        'The contract swaps the volatile WETH into USDC on Uniswap V3.',
        'The contract uses the USDC to repay the original Aave flash loan, successfully upgrading the locked collateral to stable USDC.'
      ],
      exampleScenario: {
        capitalSize: '$4,000,000 USDC',
        action: 'Atomically upgrade compound collateral from volatile WETH to stable USDC without closing position.',
        profit: 'Avoids up to $320,000 in immediate liquidation penalties',
        netBenefit: 'Saves active position from liquidation under highly volatile market conditions.'
      },
      soliditySnippet: `// 1. Temporarily deposit borrowed capital to Compound to unlock collateral
COMPOUND.supply(USDC, borrowedAmount);

// 2. Withdraw user's locked volatile collateral (WETH)
COMPOUND.withdraw(WETH, lockedWethAmount);

// 3. Swap the volatile asset to USDC to close out the Aave Flash Loan
DEX_ROUTER.swapExactTokensForTokens(lockedWethAmount, minUsdc, path, address(this), block.timestamp);`
    },
    refinancing: {
      id: 'refinancing',
      name: 'Debt Loan Refinancing',
      title: 'Debt Refinancing & Interest Optimization',
      tagline: 'Moving active loans between protocol pools to capture lower interest rates',
      icon: <Coins className="h-5 w-5 text-purple-400" />,
      illustration: (
        <div className="border border-slate-800 rounded-xl bg-slate-950 p-5 space-y-4 font-mono text-[11px]">
          <div className="flex justify-between items-center bg-slate-900/60 p-2.5 rounded border border-slate-850">
            <span className="text-amber-400 font-bold">1. IDENTIFY GAP</span>
            <span className="text-slate-400">Morpho APY: 11.2% vs. Aave V3 APY: 8.4%</span>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-red-500/5 p-3 rounded-xl border border-red-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Morpho Pool</span>
              <span className="text-red-400 font-bold font-sans text-xs">Repay 8,000,000 USDT</span>
            </div>
            <div className="bg-emerald-500/5 p-3 rounded-xl border border-emerald-500/20 text-center space-y-1">
              <span className="text-slate-400 block font-sans text-[10px] uppercase">Aave V3 Pool</span>
              <span className="text-emerald-400 font-bold font-sans text-xs">Borrow 8,000,000 USDT</span>
            </div>
          </div>
          <div className="flex justify-center py-1">
            <div className="w-0.5 h-6 border-l-2 border-dashed border-slate-800"></div>
          </div>
          <div className="flex justify-between items-center bg-emerald-950/20 p-2.5 rounded border border-emerald-900/30">
            <span className="text-emerald-400 font-bold">2. REFINANCE COMPLETED</span>
            <span className="text-emerald-300">Refinanced USDT loan to 8.4% APY. Net interest savings: $224,000/yr.</span>
          </div>
        </div>
      ),
      simpleInterpretation: 'In decentralized finance, interest borrow rates fluctuate constantly based on pool utilization and supply and demand dynamics. If you borrow stablecoins on one lending platform and discover that another platform is offering a significantly lower rate, you would normally have to pay back the loan to move it. Debt Refinancing borrows flash capital, repays the expensive loan, withdraws the underlying collateral, deposits it in the cheaper platform, borrows the cheap capital, and repays the flash loan—saving you thousands in yearly interest fees.',
      howItWorksSteps: [
        'A borrower has a $8,000,000 USDT debt structure locked on Morpho at a high 11.2% interest rate.',
        'Our refinancing contract is triggered, borrowing $8,000,000 USDT from Balancer Vault (at a near-0% rate).',
        'The contract pays off the outstanding USDT debt structure on Morpho.',
        'This unlocks the borrower’s high-value ARB collateral, allowing the contract to withdraw it completely.',
        'The contract deposits the ARB collateral into Aave V3 and borrows $8,000,000 USDT at Aave’s lower 8.4% rate.',
        'The newly borrowed USDT is returned to the Balancer Vault to settle the initial flash loan, securing a 2.8% interest drop.'
      ],
      exampleScenario: {
        capitalSize: '$8,000,000 USDT',
        action: 'Refinancing collateral and debt structure from Morpho Blue to Aave V3 Pool.',
        profit: '2.8% net borrow interest rate gap APY',
        netBenefit: 'Saves $224,000 in annualized borrowing costs for the capital client.'
      },
      soliditySnippet: `// 1. Pay off high-rate loan using borrowed flash capital
MORPHO.repay(USDT, borrowedAmount, borrowerAddress);

// 2. Withdraw collateral from high-rate vault
MORPHO.withdrawCollateral(ARB, collateralAmount, borrowerAddress);

// 3. Deposit collateral to Aave V3 and borrow cheap USDT
AAVE_POOL.supply(ARB, collateralAmount, address(this), 0);
AAVE_POOL.borrow(USDC, borrowedAmount, interestRateMode, referralCode, address(this));`
    }
  };

  const activeMod = modules[activeModule];

  return (
    <div className="space-y-10 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-fade-in">
      
      {/* HEADER SECTION */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-mono text-[9px] tracking-widest uppercase">
          <Layers className="h-3 w-3 animate-pulse" />
          <span>Core Flash Loan Ecosystem Modules</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-sans text-slate-100 tracking-tight leading-none">
          Flash Loan Application Modules
        </h1>
        <p className="font-mono text-xs text-amber-500 font-bold max-w-xl mx-auto">
          "Unlocking the 4 pillars of on-chain flash capital efficiency"
        </p>
        <p className="text-[11px] font-mono text-slate-400 max-w-2xl mx-auto">
          Flash loans represent a revolutionary breakthrough in global decentralized finance. Explore the four main functional modules that power our automated execution network below with easy-to-understand explanations and Solidity mechanics.
        </p>
      </div>

      {/* INTERACTIVE MODULE SELECTOR CONTAINER */}
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT SELECTION COLUMN (4 COLUMNS) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-950/80 border border-slate-850 rounded-xl p-4 shadow-lg space-y-3">
            <span className="font-mono text-[9px] text-amber-400 uppercase tracking-widest font-bold block pb-2 border-b border-slate-900">
              Select DeFi Module
            </span>

            <div className="space-y-2.5">
              {Object.values(modules).map((mod) => (
                <button
                  key={mod.id}
                  onClick={() => setActiveModule(mod.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all flex items-start space-x-3.5 cursor-pointer ${
                    activeModule === mod.id
                      ? 'bg-gradient-to-br from-slate-900 to-slate-950 border-amber-500/70 shadow-lg shadow-amber-500/5'
                      : 'bg-slate-950/20 border-slate-850 hover:bg-slate-900/40 hover:border-slate-800'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${
                    activeModule === mod.id ? 'bg-amber-500/10 border border-amber-500/20' : 'bg-slate-900'
                  }`}>
                    {mod.icon}
                  </div>
                  <div className="space-y-1">
                    <span className={`font-sans font-bold text-xs block ${
                      activeModule === mod.id ? 'text-amber-400' : 'text-slate-200'
                    }`}>
                      {mod.name}
                    </span>
                    <span className="text-[10px] font-sans text-slate-400 line-clamp-1 block leading-normal">
                      {mod.tagline}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-slate-950/80 border border-slate-850 rounded-xl space-y-2.5">
            <div className="flex items-center space-x-2">
              <HelpCircle className="h-4 w-4 text-amber-500" />
              <span className="font-sans font-bold text-xs text-slate-300">What is a Flash Loan?</span>
            </div>
            <p className="text-[11px] font-sans text-slate-400 leading-relaxed">
              Unlike traditional loans, flash loans require <strong>zero collateral</strong>. The capital is borrowed and returned inside a single block transaction. If the transaction cannot pay back the loan plus fee, it automatically <strong>reverts completely</strong>—meaning no funds are ever lost.
            </p>
          </div>
        </div>

        {/* RIGHT CONTENT COLUMN (8 COLUMNS) */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          <div className="bg-slate-950/80 border border-slate-850 rounded-xl overflow-hidden shadow-2xl flex-1 flex flex-col">
            
            {/* Header banner */}
            <div className="bg-slate-900/60 p-5 border-b border-slate-900 flex justify-between items-center">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  <span className="font-mono text-[9px] text-amber-500 font-bold uppercase tracking-widest">Active Module Guide</span>
                </div>
                <h2 className="font-sans font-extrabold text-lg text-slate-100">{activeMod.title}</h2>
              </div>
              <span className="font-mono text-[10px] text-emerald-400 font-bold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase">
                Ready for Mainnet
              </span>
            </div>

            {/* Content area */}
            <div className="p-6 space-y-6 flex-1 overflow-y-auto max-h-[600px] scrollbar-thin">
              
              {/* DESCRIPTION SECTION */}
              <div className="space-y-2.5">
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider block">Simple English Interpretation</span>
                <p className="text-xs font-sans text-slate-300 leading-relaxed">
                  {activeMod.simpleInterpretation}
                </p>
              </div>

              {/* DYNAMIC ILLUSTRATION PANEL */}
              <div className="space-y-2.5">
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider block">Step-by-Step Flow Illustration</span>
                {activeMod.illustration}
              </div>

              {/* HOW IT WORKS SECTION */}
              <div className="space-y-3 bg-slate-900/40 p-5 rounded-xl border border-slate-900/60">
                <span className="font-sans font-bold text-xs text-slate-200 block">How the Contract Executes This Atomically:</span>
                <ul className="space-y-2">
                  {activeMod.howItWorksSteps.map((step, index) => (
                    <li key={index} className="flex items-start space-x-2.5 font-sans text-[11px] text-slate-400 leading-relaxed">
                      <span className="h-4 w-4 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-mono text-[9px] flex-shrink-0 mt-0.5">
                        {index + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* REALISTIC FINANCIAL PARAMETERS EXAMPLE */}
              <div className="grid sm:grid-cols-2 gap-4 bg-slate-950 p-4 rounded-xl border border-slate-850">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Simulated Sizing</span>
                  <span className="text-xs font-sans font-bold text-slate-200 block">{activeMod.exampleScenario.capitalSize}</span>
                  <span className="text-[10px] font-sans text-slate-400 leading-tight block">{activeMod.exampleScenario.action}</span>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-slate-500 uppercase">Gross Profit Spread</span>
                  <span className="text-xs font-sans font-bold text-emerald-400 block">{activeMod.exampleScenario.profit}</span>
                  <span className="text-[10px] font-sans text-slate-400 leading-tight block">{activeMod.exampleScenario.netBenefit}</span>
                </div>
              </div>

              {/* SOLIDITY IMPLEMENTATION EXPLAINER */}
              <div className="space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider block">Solidity Code Core logic</span>
                  <span className="text-[9px] font-mono text-slate-500 block">solc ^0.8.24</span>
                </div>
                <pre className="p-4 bg-slate-950 border border-slate-900 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto whitespace-pre selection:bg-slate-800">
                  {activeMod.soliditySnippet}
                </pre>
              </div>

            </div>

            {/* Bottom info card */}
            <div className="bg-slate-900/40 p-4 px-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-3 text-[10px] font-mono text-slate-400">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-4 w-4 text-emerald-500" />
                <span>Fully compatible with ERC-4337 Sponsored Paymaster calls</span>
              </div>
              <span className="text-amber-500 font-bold">100% Gas Reimbursement Guaranteed</span>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
