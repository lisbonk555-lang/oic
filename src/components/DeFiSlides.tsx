import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  Terminal, 
  Cpu, 
  Shield, 
  HelpCircle, 
  Sparkles, 
  TrendingUp, 
  CheckCircle, 
  FileText, 
  Zap, 
  Coins, 
  Workflow, 
  Activity, 
  Info,
  Maximize2,
  Clock,
  Code
} from 'lucide-react';

interface SlideItem {
  id: number;
  title: string;
  subtitle: string;
  category: 'CAPITAL' | 'ARBITRAGE' | 'LIQUIDATION' | 'GASLESS' | 'SMART CONTRACTS' | 'SECURITY';
  description: string;
  icon: React.ReactNode;
  imageUrl: string;
  bulletPoints: string[];
  technicalCode: string;
}

export default function DeFiSlides() {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const slides: SlideItem[] = [
    {
      id: 1,
      category: 'CAPITAL',
      title: 'Mastering Capital Efficiency',
      subtitle: 'The Revolutionary Breakthrough of Flash Loans',
      description: 'Flash loans completely rewrite the rules of global finance by decoupling capital from wealth. Traditionally, accessing $10,000,000 required significant credit history or high-value collateral. Oskayi allows any developer to borrow millions of dollars of uncollateralized assets for a fraction of a second, execute high-yield atomic transactions, and return the capital—all within the single block timeframe.',
      icon: <Zap className="h-5 w-5 text-amber-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Zero Upfront Collateral Required: Borrow purely based on code-level repayment guarantees.',
        'Perfect Equalizer: Democratic access to massive pools of institutional liquidity.',
        'EVM Execution Frame: The entire sequence happens synchronously in a single transaction block.'
      ],
      technicalCode: `// ERC-3156 standard flash loan borrower trigger
function flashBorrow(address token, uint256 amount) public {
    bytes memory data = abi.encode(token, amount);
    uint256 fee = FLASH_LENDER.flashFee(token, amount);
    IERC20(token).approve(address(FLASH_LENDER), amount + fee);
    FLASH_LENDER.flashLoan(this, token, amount, data);
}`
    },
    {
      id: 2,
      category: 'CAPITAL',
      title: 'Atomic Transactions & Rollback Security',
      subtitle: 'Why Flash Loan Capital Bears Absolute Zero Risk',
      description: 'The core guarantee of a flash loan lies in the atomicity of EVM transactions. In decentralized smart contracts, a transaction is an all-or-nothing proposition. If the borrowed capital cannot be repaid with the required interest (premium) at the end of the execution frame, the entire sequence is automatically reverted. Any intermediate trades are wiped from state, ensuring zero loss.',
      icon: <Shield className="h-5 w-5 text-emerald-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1639322537228-f710d846310a?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Atomic Reverts: If profitability validation checks return false, the block state completely rolls back.',
        'No Principal At Risk: Lenders are mathematically guaranteed to receive capital back.',
        'Risk-free Trading: Arbitrageurs only pay cheap gas fees (or nothing when sponsored) on aborted attempts.'
      ],
      technicalCode: `// Enforcing profitability checks before state execution closes
uint256 finalBalance = IERC20(token).balanceOf(address(this));
require(finalBalance >= totalRepaymentAmount, "Negative yield: Reverting block state");`
    },
    {
      id: 3,
      category: 'CAPITAL',
      title: 'Aave V3 Flash Borrowing',
      subtitle: 'Tapping into the Deepest Decentralized Liquidity Reservoirs',
      description: 'Aave V3 functions as the bedrock of global flash lending, charging a flat 0.09% fee (9 basis points) for instant access to billions of dollars in liquidity. Oskayi interfaces natively with Aave V3 pools on Base and Arbitrum to minimize latency and gas overhead, allowing atomic execution contracts to call simple flash receiver functions securely.',
      icon: <Coins className="h-5 w-5 text-indigo-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1642104704074-907c0698cbd9?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Deep Liquidity Pools: Instantly call up to $50,000,000 USDC without pool slippage.',
        'Standardized Callbacks: Simple receiver interface binds parameters cleanly to the execution contract.',
        'Multi-asset Borrow: Borrow multiple assets concurrently inside a single transaction.'
      ],
      technicalCode: `// Calling Aave V3 Pool Simple Flash Loan interface
POOL.flashLoanSimple(
    address(receiverContract),
    assetAddress,
    borrowAmount,
    params,
    referralCode
);`
    },
    {
      id: 4,
      category: 'ARBITRAGE',
      title: 'Decentralized Price Arbitrage',
      subtitle: 'Capturing High-Value Spreads Across Scattered Pools',
      description: 'Prices on decentralized exchanges (DEXs) are determined independently by constant product formulas (x * y = k). Massive trading volumes on one platform can trigger price disparities (spreads) relative to another. Oskayi on-chain bots continuously crawl the mempool, identify these spreads, borrow flash capital, buy at the cheaper source, and instantly sell at the premium destination.',
      icon: <TrendingUp className="h-5 w-5 text-amber-500" />,
      imageUrl: 'https://images.unsplash.com/photo-1621761191319-c6fb62004040?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Market Stabilization: Arbitrage continuously aligns prices across different isolated pools.',
        'Spread Capture: Even micro-discrepancies (0.3%) generate substantial returns when scaled to $10,000,000.',
        'Zero Volatility Exposure: Since buy and sell occur in the same block, external price movements cannot affect profit.'
      ],
      technicalCode: `// Swapping on Venue A, then selling on Venue B inside callback
uint256 wethBought = routerA.swapExactTokensForTokens(amountUSDC, minWETH, pathA, address(this), deadline);
uint256 usdcReturned = routerB.swapExactTokensForTokens(wethBought, minUSDC, pathB, address(this), deadline);`
    },
    {
      id: 5,
      category: 'ARBITRAGE',
      title: 'Aerodrome vs. Uniswap V3 Price Convergence',
      subtitle: 'The Mechanics of Base Network Arbitrage Loops',
      description: 'Base Mainnet is currently home to fierce DEX competition, with Aerodrome and Uniswap V3 representing the two primary liquidity venues. Because Aerodrome utilizes concentrated liquidity and custom ve(3,3) gauges while Uniswap relies on multi-fee tier ticks, significant price gaps frequently emerge on pairs like WETH/USDC, providing excellent flash loan opportunities.',
      icon: <Workflow className="h-5 w-5 text-blue-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1644024541295-ac9f538a57dc?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Concentrated Liquidity Squeezes: Rapid price ticks create temporary high-slippage inefficiencies.',
        'Dynamic Multi-hop Routing: Oskayi dynamically routes through intermediate tokens if direct pools are congested.',
        'L2 Fee Efficiency: Utilizing Base Network drops the transaction gas cost to pennies, boosting net yields.'
      ],
      technicalCode: `// Path definition for WETH-USDC Base loop
address[] memory pathA = new address[](2);
pathA[0] = USDC;
pathA[1] = WETH; // Aerodrome Path
address[] memory pathB = new address[](2);
pathB[0] = WETH;
pathB[1] = USDC; // Uniswap V3 Path`
    },
    {
      id: 6,
      category: 'LIQUIDATION',
      title: 'Risk Recovery & Debt Liquidation',
      subtitle: 'Strengthening Protocol Solvency While pocketing Bounties',
      description: 'Lending protocols like Aave and Compound require borrowers to over-collateralize their positions. If a borrower’s collateral value drops due to market volatility, their Health Factor drops below 1.0, posing a risk of bad debt. To prevent insolvency, the platform opens the position for liquidation. Anyone can pay off the debt and claim the collateral at an 8% to 10% discount.',
      icon: <Activity className="h-5 w-5 text-red-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'System Integrity Guard: Liquidators prevent cascading defaults across DeFi pools.',
        'Collateral Discount Capture: Instantly acquire premium assets (WETH, WBTC) below market rates.',
        'Flash Capital Enabled: Pay millions in outstanding debt without owning any stablecoins.'
      ],
      technicalCode: `// Liquidate unhealthy loan on Aave V3 pool
AAVE_POOL.liquidationCall(
    collateralAsset,
    debtAsset,
    unhealthyUserAddress,
    debtToRepay,
    receiveAToken // False to receive underlying asset directly
);`
    },
    {
      id: 7,
      category: 'LIQUIDATION',
      title: 'Collateral Liquidation Bounty Loops',
      subtitle: 'The 1-Transaction Conversion Flow',
      description: 'Upon liquidating a position, the executor receives the borrower’s collateral (e.g., WETH) at a discount. However, flash loans must be repaid in the original debt asset (e.g., USDC). This requires an atomic routing step where the acquired WETH is instantly swapped back into USDC on a high-depth DEX. The flash loan is settled, and the remaining USDC discount bounty is kept as profit.',
      icon: <Coins className="h-5 w-5 text-emerald-500" />,
      imageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Atomic Swaps: Seized collateral is immediately swapped to stablecoins within the callback function.',
        'Slippage Minimization: Advanced routing splits the swap across multiple DEXs to protect the discount margin.',
        'Net Profit Distribution: The entire loop completes in 2 seconds, transferring net gains directly to the user.'
      ],
      technicalCode: `// Convert seized collateral to debt asset to satisfy flash loan
uint256 seizedCollateralBalance = IERC20(WETH).balanceOf(address(this));
IERC20(WETH).safeApprove(address(DEX_ROUTER), seizedCollateralBalance);
DEX_ROUTER.swapExactTokensForTokens(seizedCollateralBalance, minStableRequired, path, address(this), block.timestamp);`
    },
    {
      id: 8,
      category: 'GASLESS',
      title: 'ERC-4337 Account Abstraction',
      subtitle: 'The Architecture of Gasless UserOperations',
      description: 'Traditional Web3 transactions require users to hold native tokens (ETH) in their external wallets to pay for gas, creating a severe friction point. ERC-4337 introduces Account Abstraction, turning user accounts into smart contracts (Smart Accounts). Instead of standard transactions, users sign "UserOperations" which are bundled together and submitted on-chain.',
      icon: <Cpu className="h-5 w-5 text-purple-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Smart Account Contract: Wallets operate as modular programmable entities.',
        'UserOperations (UserOps): Packaged structures describing the target call, execution limits, and signatures.',
        'Bundler Pool: Off-chain operators aggregate multiple UserOps into a single standard Ethereum transaction.'
      ],
      technicalCode: `struct UserOperation {
    address sender;
    uint256 nonce;
    bytes initCode;
    bytes callData;
    uint256 callGasLimit;
    uint256 verificationGasLimit;
    uint256 preVerificationGas;
    uint256 maxFeePerGas;
    uint256 maxPriorityFeePerGas;
    bytes paymasterAndData;
    bytes signature;
}`
    },
    {
      id: 9,
      category: 'GASLESS',
      title: 'VerifyingPaymasters',
      subtitle: 'Sponsoring Complex Smart Contract Execution',
      description: 'A Paymaster is a specialized contract defined in ERC-4337 that can agree to pay the gas costs of a UserOperation on behalf of the user. Oskayi integrates a fully-compliant VerifyingPaymaster. This enables "Oskayi Vision Financing" to sponsor 100% of the gas fees for approved applicants, ensuring that users can execute massive flash loans with absolutely $0 out-of-pocket.',
      icon: <CheckCircle className="h-5 w-5 text-amber-500" />,
      imageUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Gas Sponsorship: The Paymaster is pre-funded with gas tokens (ETH) to settle bundler fees.',
        'Cryptographic Validation: The Paymaster validates signatures off-chain, verifying that the proposal is sponsored.',
        'Safe Reverts: Even if the transaction reverts on-chain, the Paymaster pays for the reverted block gas.'
      ],
      technicalCode: `// VerifyingPaymaster contract validation callback
function validatePaymasterUserOp(
    UserOperation calldata userOp,
    bytes32 userOpHash,
    uint256 maxCost
) external override returns (bytes memory context, uint256 validationData) {
    _requireSignatureIsValid(userOp);
    return (abi.encode(userOp.sender), 0);
}`
    },
    {
      id: 10,
      category: 'SMART CONTRACTS',
      title: 'Dynamic Solidity Compilation',
      subtitle: 'Parameter-Injected Bytecode Tailored For Every Run',
      description: 'To guarantee absolute efficiency and bypass reentrancy vulnerabilities, Oskayi does not use static, generic execution contracts. Instead, when a user defines an execution path or proposal, the system dynamically compiles a custom Solidity contract, injecting the exact pool addresses, beneficiary wallet, and budget limits as immutable constants directly into the bytecode.',
      icon: <Code className="h-5 w-5 text-amber-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Immutable Parameters: Savings on gas because immutable variables bypass expensive storage (SLOAD) reads.',
        'Tailored Architecture: No unused modules, reducing contract size and compilation limits.',
        'Dynamic Deployment: Contract is deployed atomically using CREATE2 with deterministic addresses.'
      ],
      technicalCode: `// Dynamic parameter injection template compile
uint256 public constant REQUESTED_BUDGET = \${budgetAmount} * 10**6;
uint255 public constant TARGET_DISCOUNT_BPS = \${discountBps};
address public constant BENEFICIARY = \${userAddress};`
    },
    {
      id: 11,
      category: 'SECURITY',
      title: 'Nexus Mutual Atomic Insurance Protection',
      subtitle: 'Hedging Price Deviations and Pool Latency Instantly',
      description: 'High-volume on-chain executions can be vulnerable to frontrunning, rapid block-time drift, or unexpected pool imbalances. Oskayi mitigates these operational risks by integrating synchronous coverage. Inside the flash loan callback, a portion of the collateral proceeds is dynamically sent to Nexus Mutual, binding atomic downside protection against trade failures.',
      icon: <Shield className="h-5 w-5 text-blue-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Synchronous Hedging: Insurance is purchased and activated inside the exact same execution block.',
        'Downside Protection: Protects high-volume liquidation margins from flash pool imbalances.',
        'Complete Safety: If insurance cannot be bound, the execution contract reverts, keeping funds safe.'
      ],
      technicalCode: `// Atomic cover purchase on Nexus Mutual inside flash receiver
try nexusMutualInsurance.purchaseCoverage(asset, acquiredAmount) returns (uint256 policyId) {
    // Coverage activated and bound atomically
} catch {
    revert("Atomic insurance acquisition failed; reverting execution");
}`
    },
    {
      id: 12,
      category: 'CAPITAL',
      title: 'Balancer Multi-Asset Vaults',
      subtitle: 'Waterfall Capital Aggregation & Split Loans',
      description: 'When the requested flash loan volume exceeds the liquidity limits of a single protocol, Oskayi triggers the Waterfall Routing mechanism. Balancer Vaults function as a single entry point for massive multi-asset liquidity, charging near-zero fees (0.01% or less). Oskayi splits the target loan size, pulling allocations concurrently from Aave V3 and Balancer Vault.',
      icon: <Layers className="h-5 w-5 text-indigo-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1639322537504-64177709c2ab?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Heavy Capital Splits: Borrow up to $100,000,000 across multiple pools concurrently.',
        'Balancer Vault Architecture: Singular vault contract holds all assets, simplifying callback routes.',
        'Waterfall Routing: Automatically pulls from lowest fee sources first, scaling up only when needed.'
      ],
      technicalCode: `// Requesting flash loan from Balancer Vault
vault.flashLoan(
    receiverAddress,
    tokensArray,
    amountsArray,
    userDataBytes
);`
    },
    {
      id: 13,
      category: 'SECURITY',
      title: 'Slippage Tolerances & Frontrun Protection',
      subtitle: 'Defeating MEV Bots and Competitor Frontrunning',
      description: 'Public blockchain mempools are crawled constantly by highly advanced MEV frontrunning bots. When a bot spots an profitable arbitrage or liquidation transaction, it attempts to "sandwich" or frontrun it by bidding a slightly higher gas price (Priority Fee). Oskayi protects capital by executing transactions through private RPC channels (Flashbots Protect, Base Builder RPC).',
      icon: <Activity className="h-5 w-5 text-orange-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Private RPC Relayers: Transactions bypass the public mempool completely, invisible to frontrun crawlers.',
        'Strict Slippage Guards: Code level slippage requirements revert the transaction if price fluctuates by even 0.05%.',
        'Direct Block Bundling: Transactions are submitted directly to block validators as atomic bundles.'
      ],
      technicalCode: `// Strict slippage tolerance requirements inside swap payload
uint256 minExpectedAmount = (inputAmount * (10000 - slippageBps)) / 10000;
require(receivedAmount >= minExpectedAmount, "Slippage guard: Out-of-bounds price impact");`
    },
    {
      id: 14,
      category: 'SECURITY',
      title: 'Protective Oracle Price Anchors',
      subtitle: 'Leveraging Chainlink Feeds for In-Contract Safety Checks',
      description: 'DEX pool ratios are vulnerable to manipulation (e.g. via flash loan price manipulation attacks). To prevent our execution contracts from trading at artificially inflated or deflated prices, Oskayi integrates Chainlink Decentralized Oracles as secondary safety anchors. Before executing any swap, the contract compares pool prices to the true off-chain aggregate rate.',
      icon: <Shield className="h-5 w-5 text-emerald-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Decentralized Data Feeds: Real-time, tamper-resistant aggregate price benchmarks.',
        'Deviation Limits: Reject swaps if DEX pool price deviates from the Chainlink feed by more than 1.5%.',
        'Attack Proofing: Makes the execution contract absolutely immune to local pool manipulation exploits.'
      ],
      technicalCode: `// Check DEX price against Chainlink price feed
(, int256 chainlinkPrice,,,) = priceFeed.latestRoundData();
require(Math.abs(dexPrice - uint256(chainlinkPrice)) <= priceDeviationThreshold, "Oracle Guard: Price disparity detected");`
    },
    {
      id: 15,
      category: 'SMART CONTRACTS',
      title: 'EVM Cancun Transient Storage Optimization',
      subtitle: 'Unlocking Massive Gas Savings via TSTORE & TLOAD',
      description: 'The recent EVM Cancun hard fork introduced transient storage opcodes (TSTORE and TLOAD), which persist only during the lifetime of a single transaction and are wiped afterwards. This is perfect for flash loans! Oskayi utilizes transient storage to store callback flags and verification state, reducing gas costs of flash operations by up to 40%.',
      icon: <FileText className="h-5 w-5 text-amber-500" />,
      imageUrl: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Zero SLOAD/SSTORE Costs: Transient storage bypasses permanent storage fees completely.',
        'Gas Reduction: Callback confirmation flag costs only 100 gas instead of 20,000 permanent gas.',
        'Enhanced Reentrancy Safety: Transient lock state is guaranteed to clear at the end of the execution block.'
      ],
      technicalCode: `// Utilizing transient storage assembly in callback lock
assembly {
    tstore(0, 1) // Store 1 in transient slot 0 (active lock)
    let val := tload(0) // Read lock value
}`
    },
    {
      id: 16,
      category: 'LIQUIDATION',
      title: 'Lending Pool Debt Refinancing',
      subtitle: 'Automated Borrow Rate Optimization across DeFi Markets',
      description: 'Borrow interest rates in decentralized lending pools fluctuate rapidly depending on market supply and demand. If a borrower has a large stablecoin debt on Compound at 11% interest, and Aave V3’s rate drops to 8%, they are losing thousands of dollars daily. Oskayi automates debt refinancing, moving the entire position atomically without requiring the user to pay off their loan first.',
      icon: <Coins className="h-5 w-5 text-purple-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Atomic Migration: Pay off Morpho/Compound debt, withdraw collateral, deposit to Aave V3, and borrow again.',
        'Zero Capital Requirement: Refinanced using Balancer Flash Loan capital to temporarily bridge the debt swap.',
        'Interest Yield Optimization: Minimizes annualized borrow costs under highly competitive rates.'
      ],
      technicalCode: `// Repay high-rate borrow, unlock collateral, re-borrow at lower rate
MORPHO.repay(USDT, borrowAmount, userAddress);
MORPHO.withdrawCollateral(WETH, collateralAmount, userAddress);
AAVE_POOL.supply(WETH, collateralAmount, address(this), 0);
AAVE_POOL.borrow(USDT, borrowAmount, interestRateMode, referralCode, address(this));`
    },
    {
      id: 17,
      category: 'LIQUIDATION',
      title: 'Collateral Swap Portfolio Upgrades',
      subtitle: 'Defending Active Debt Positions from Impending Volatility',
      description: 'Under severe market conditions, volatile collateral backing loans (e.g. WETH or ARB) can experience rapid price declines, putting positions at high risk of liquidation. Oskayi enables users to execute collateral swaps atomically: borrowing stablecoins to pay off the debt, swapping the volatile collateral for stable USDC, and depositing the USDC back into the active loan position.',
      icon: <Layers className="h-5 w-5 text-indigo-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Active Position Safeguarding: Avoid up to 10% liquidation penalties by upgrading collateral under stress.',
        'Zero-liquidity Repayments: Bridge the upgrade using flash capital, avoiding manually funding stablecoins.',
        'Atomic Execution: Swapping and re-securing completes in a single block, keeping the position open.'
      ],
      technicalCode: `// Unlock volatile collateral (WETH) by temporarily bridging debt
COMPOUND.supply(USDC, flashLoanAmount);
COMPOUND.withdraw(WETH, lockedWethAmount);
DEX_ROUTER.swapExactTokensForTokens(lockedWethAmount, minUsdcOut, path, address(this), block.timestamp);`
    },
    {
      id: 18,
      category: 'SECURITY',
      title: 'Co-signing & Multi-sig Custody Guards',
      subtitle: 'Enforcing Enterprise-Grade Access Controls',
      description: 'To protect institutional assets, Oskayi implements multi-level cryptographic access controls. Execution smart contracts utilize a dual-role access control structure. Action triggers require co-signing by both the operator (our automated low-latency off-chain bot) and the administrator (the institutional client or a multi-sig wallet).',
      icon: <Shield className="h-5 w-5 text-blue-500" />,
      imageUrl: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'AccessControl Roles: Clear separation between OPERATOR_ROLE (bot execution) and DEFAULT_ADMIN_ROLE (owner).',
        'Multi-signature Verification: Crucial operations (contract upgrades, module changes) require Gnosis Safe signatures.',
        'Immutable Code Paths: Vital safety rules are non-upgradable, protecting user wallets from contract overrides.'
      ],
      technicalCode: `// Enforce role checks on core contract execution functions
require(hasRole(OPERATOR_ROLE, msg.sender), "Access Control: Caller is not an authorized operator");`
    },
    {
      id: 19,
      category: 'ARBITRAGE',
      title: 'Dynamic Mempool Crawling Algorithms',
      subtitle: 'Spotting Multi-hop Arbitrage Paths in the Pendulum State',
      description: 'Arbitrage opportunities are highly time-sensitive and are often closed out within 1-2 blocks. Oskayi operates an off-chain network of highly optimized Rust crawlers. These crawlers listen to mempool events in real time, simulating state changes of pending transactions to predict profitable price discrepancies before they are even written to a block.',
      icon: <Activity className="h-5 w-5 text-emerald-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Rust Mempool Crawler: Sub-millisecond parsing of pending pool transaction logs.',
        'State Simulation: Evaluates price shifts and slips before they are committed on-chain.',
        'High-speed Bundling: Instantly generates and sends the corresponding Oskayi execution call.'
      ],
      technicalCode: `// Rust crawler structure listening to pending EVM logs
let filter = Filter::new().event("Swap(address,uint256,uint256,uint256,uint256,address)");
let mut stream = provider.subscribe_logs(&filter).await?;
while let Some(log) = stream.next().await {
    simulate_arbitrage_profit(log).await;
}`
    },
    {
      id: 20,
      category: 'SECURITY',
      title: 'The Future of Oskayi Instant Capital',
      subtitle: 'Complete Cross-Chain AI-driven Autopilot MEV Execution',
      description: 'Oskayi represents the frontier of decentralized capital efficiency. By combining dynamic Solidity compiling, ERC-4337 Account Abstraction gas sponsorship, private RPC relayers, and advanced off-chain mempool crawlers, we offer an institutional-grade suite. In future releases, Oskayi will incorporate neural-grounded AI strategies to automatically allocate pools across cross-chain opportunities.',
      icon: <Sparkles className="h-5 w-5 text-amber-400" />,
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
      bulletPoints: [
        'Cross-chain Aggregation: Atomic bridges to instantly execute multi-chain arbitrage loops.',
        'Autopilot Allocators: Smart accounts automatically migrate liquidity to optimize yield yields.',
        'AI Strategy Core: Deep learning networks constantly tune transaction tolerances based on gas.'
      ],
      technicalCode: `// Complete Oskayi Vision Financer 1-transaction finalized state
emit CoreAutopilotMigrationSuccess(
    block.number,
    aggregatedProfitUSD,
    sponsoredGasSpent
);`
    }
  ];

  // Auto slideshow player logic
  useEffect(() => {
    if (isPlaying) {
      timerRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 6000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, slides.length]);

  const activeSlide = slides[currentSlide];

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <div className={`space-y-8 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-fade-in ${isFullscreen ? 'fixed inset-0 z-50 bg-slate-950 overflow-y-auto pb-12' : ''}`}>
      
      {/* HEADER BANNER */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center space-x-1.5 bg-amber-500/10 border border-amber-500/20 text-amber-400 px-3 py-1 rounded-full font-mono text-[9px] tracking-widest uppercase">
          <Sparkles className="h-3 w-3 animate-pulse" />
          <span>Institutional Education Deck</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold font-sans text-slate-100 tracking-tight leading-none">
          Oskayi DeFi Masterclass
        </h1>
        <p className="font-mono text-xs text-amber-500 font-bold max-w-xl mx-auto">
          "Interactive 20-Slide Capital & Flash Loan Curriculum"
        </p>
        <p className="text-[11px] font-mono text-slate-400 max-w-2xl mx-auto">
          Click the interactive slide deck below to master the four core pillars of flash loans, dynamic Solidity compilers, ERC-4337 verifying paymasters, and on-chain MEV arbitrage loops with real-time code mechanics.
        </p>
      </div>

      {/* CORE DISPLAY WINDOW GRID */}
      <div className="grid lg:grid-cols-12 gap-8 items-stretch">
        
        {/* LEFT COLUMN: INDEX SELECTION OF 20 SLIDES (4 COLUMNS) */}
        <div className="lg:col-span-4 flex flex-col h-[650px] bg-slate-950 border border-slate-850 rounded-xl overflow-hidden p-4">
          <div className="flex justify-between items-center pb-2.5 border-b border-slate-900 mb-3 flex-shrink-0">
            <span className="font-mono text-[10px] text-amber-400 uppercase tracking-widest font-bold flex items-center gap-1.5">
              <Layers className="h-3.5 w-3.5" />
              Course Curriculum
            </span>
            <span className="font-mono text-[10px] text-slate-500">{currentSlide + 1} / 20</span>
          </div>

          {/* Interactive thumb grid */}
          <div className="flex-1 overflow-y-auto pr-1 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  setCurrentSlide(idx);
                  setIsPlaying(false);
                }}
                className={`w-full p-2.5 rounded-lg border text-left transition-all flex items-center space-x-3 cursor-pointer ${
                  currentSlide === idx
                    ? 'bg-gradient-to-r from-slate-900 to-slate-950 border-amber-500/50 shadow shadow-amber-500/5'
                    : 'bg-slate-950/20 border-slate-900 hover:bg-slate-900/30'
                }`}
              >
                <span className={`font-mono text-[10px] w-5 text-right flex-shrink-0 ${
                  currentSlide === idx ? 'text-amber-400 font-bold' : 'text-slate-600'
                }`}>
                  {s.id.toString().padStart(2, '0')}
                </span>
                
                <div className={`p-1.5 rounded-md flex-shrink-0 ${
                  currentSlide === idx ? 'bg-amber-500/10' : 'bg-slate-900'
                }`}>
                  {React.cloneElement(s.icon as React.ReactElement, { className: `h-3.5 w-3.5 ${currentSlide === idx ? 'text-amber-400' : 'text-slate-400'}` })}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <span className={`font-sans font-bold text-[11px] block truncate ${
                    currentSlide === idx ? 'text-amber-400' : 'text-slate-300'
                  }`}>
                    {s.title}
                  </span>
                  <span className="text-[9px] font-mono text-slate-500 block truncate uppercase">
                    {s.category}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Playback Controls Footer */}
          <div className="pt-3 border-t border-slate-900 mt-3 flex justify-between items-center flex-shrink-0">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              className={`px-3 py-1.5 rounded-md font-sans text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${
                isPlaying ? 'bg-amber-500 text-slate-950' : 'bg-slate-900 text-slate-300 hover:text-slate-100'
              }`}
            >
              {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>{isPlaying ? 'Autoplay On' : 'Autoplay'}</span>
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 bg-slate-900 border border-slate-800 rounded-md text-slate-400 hover:text-slate-200 cursor-pointer"
              title="Toggle Fullscreen Mode"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: ACTIVE SLIDE VIEWER (8 COLUMNS) */}
        <div className="lg:col-span-8 flex flex-col h-[650px] bg-slate-950 border border-slate-850 rounded-xl overflow-hidden shadow-2xl relative">
          
          {/* BACKGROUND GLOW */}
          <div className="absolute inset-0 opacity-10 pointer-events-none bg-cover bg-center" style={{ backgroundImage: `url('/src/assets/images/oskayi_glow_bg_1782361453341.jpg')` }}></div>
          
          {/* Slide Category Header Banner */}
          <div className="bg-slate-900/40 p-4 border-b border-slate-900 flex justify-between items-center flex-shrink-0 z-10 relative">
            <div className="flex items-center space-x-2.5">
              <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-mono text-[9px] font-bold uppercase tracking-wider">
                {activeSlide.category}
              </span>
              <span className="font-mono text-[9px] text-slate-500 uppercase tracking-widest flex items-center gap-1">
                <Clock className="h-3 w-3" />
                Lesson {activeSlide.id} of 20
              </span>
            </div>

            {/* Quick Arrow controls */}
            <div className="flex items-center space-x-1.5">
              <button
                onClick={handlePrev}
                className="p-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={handleNext}
                className="p-1 rounded bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* ACTIVE CONTENT AREA */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin z-10 relative">
            
            {/* Visual Hero Card with descriptive text over top */}
            <div className="relative h-44 rounded-xl overflow-hidden border border-slate-900 group">
              <img 
                src={activeSlide.imageUrl} 
                alt={activeSlide.title} 
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
              
              <div className="absolute bottom-4 left-4 right-4">
                <span className="font-sans font-extrabold text-lg sm:text-xl text-slate-100 tracking-tight leading-none block drop-shadow-md">
                  {activeSlide.title}
                </span>
                <span className="font-sans text-xs text-amber-400 font-medium block leading-normal drop-shadow">
                  {activeSlide.subtitle}
                </span>
              </div>
            </div>

            {/* Detailed Description */}
            <div className="space-y-2">
              <span className="font-mono text-[9px] text-slate-400 uppercase tracking-widest block font-bold">Concept Analysis</span>
              <p className="text-xs font-sans text-slate-300 leading-relaxed">
                {activeSlide.description}
              </p>
            </div>

            {/* Core Bullet points */}
            <div className="space-y-2 bg-slate-900/30 p-4 rounded-xl border border-slate-900/60">
              <span className="font-sans font-bold text-xs text-slate-200 block">Critical Lessons & Core Insights</span>
              <ul className="space-y-2">
                {activeSlide.bulletPoints.map((pt, index) => (
                  <li key={index} className="flex items-start space-x-2 font-sans text-[11px] text-slate-400 leading-relaxed">
                    <span className="h-4 w-4 rounded-full bg-slate-800 text-slate-300 flex items-center justify-center font-mono text-[9px] flex-shrink-0 mt-0.5">
                      {index + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Code Scaffold */}
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <span className="font-mono text-[9px] text-slate-400 uppercase tracking-widest block font-bold">On-Chain Code Mechanics</span>
                <span className="text-[9px] font-mono text-slate-500">solc ^0.8.24</span>
              </div>
              <pre className="p-4 bg-slate-950 border border-slate-900 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto whitespace-pre selection:bg-slate-800">
                {activeSlide.technicalCode}
              </pre>
            </div>

          </div>

          {/* Masterclass Bottom Footer Indicator */}
          <div className="bg-slate-900/40 p-3.5 px-6 border-t border-slate-900 flex justify-between items-center flex-shrink-0 text-[10px] font-mono text-slate-500 z-10 relative">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-emerald-500" />
              <span>Oskayi Capital Security Protocol Compliant</span>
            </div>
            <span className="text-amber-500 font-bold uppercase tracking-wider">Lesson Progress: {Math.round(((currentSlide + 1) / 20) * 100)}%</span>
          </div>

        </div>

      </div>

    </div>
  );
}
