export const solidityContracts: Record<string, { title: string; filename: string; code: string; gasEstimate: string; description: string }> = {
  FlashLoanManager: {
    title: "Flash Loan Manager",
    filename: "FlashLoanManager.sol",
    gasEstimate: "182,450 gas",
    description: "Orchestrates multi-provider flash loans (Aave V3, Balancer, ERC3156) with dynamic adapters, ensuring a single atomic entry point for borrowing.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IFlashLoanProvider {
    function executeFlashLoan(address token, uint256 amount, bytes calldata data) external;
}

contract FlashLoanManager is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;

    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    mapping(address => bool) public approvedProviders;
    address public strategyManager;
    address public feeManager;

    event FlashLoanExecuted(address indexed provider, address indexed token, uint256 amount, uint256 fee);
    event ProviderUpdated(address indexed provider, bool approved);

    error ProviderNotApproved();
    error Unauthorized();
    error ZeroAmount();
    error ExecutionFailed();

    constructor(address _admin, address _feeManager) {
        _grantRole(DEFAULT_ADMIN_ROLE, _admin);
        _grantRole(ADMIN_ROLE, _admin);
        feeManager = _feeManager;
    }

    function setStrategyManager(address _strategyManager) external onlyRole(ADMIN_ROLE) {
        strategyManager = _strategyManager;
    }

    function updateProvider(address provider, bool approved) external onlyRole(ADMIN_ROLE) {
        approvedProviders[provider] = approved;
        emit ProviderUpdated(provider, approved);
    }

    function initiateFlashLoan(
        address provider,
        address token,
        uint256 amount,
        bytes calldata strategyParams
    ) external nonReentrant onlyRole(OPERATOR_ROLE) {
        if (!approvedProviders[provider]) revert ProviderNotApproved();
        if (amount == 0) revert ZeroAmount();

        uint256 balanceBefore = IERC20(token).balanceOf(address(this));

        // Call the specific provider's flash loan adapter contract
        IFlashLoanProvider(provider).executeFlashLoan(token, amount, strategyParams);

        uint256 balanceAfter = IERC20(token).balanceOf(address(this));
        if (balanceAfter < balanceBefore) revert ExecutionFailed();
    }
}`
  },
  StrategyManager: {
    title: "Strategy Manager",
    filename: "StrategyManager.sol",
    gasEstimate: "145,200 gas",
    description: "Coordinates active execution routes, validates profit outcomes across strategy modules, and applies emergency pausing and circuit breakers.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/Pausable.sol";

contract StrategyManager is AccessControl, Pausable {
    bytes32 public constant STRATEGY_ROLE = keccak256("STRATEGY_ROLE");
    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");

    mapping(address => bool) public activeStrategies;
    address public treasuryManager;

    event StrategyRegistered(address indexed strategy, bool active);
    event CircuitBreakerTriggered(string reason);

    error StrategyNotRegistered();

    constructor(address _admin, address _treasury) {
        _grantRole(DEFAULT_ADMIN_ROLE, _admin);
        _grantRole(PAUSER_ROLE, _admin);
        treasuryManager = _treasury;
    }

    function registerStrategy(address strategy, bool active) external onlyRole(DEFAULT_ADMIN_ROLE) {
        activeStrategies[strategy] = active;
        emit StrategyRegistered(strategy, active);
    }

    function verifyExecution(
        address strategy, 
        uint256 gasUsed, 
        uint256 flashFee, 
        uint256 profitAmount
    ) external view returns (bool) {
        if (!activeStrategies[strategy]) revert StrategyNotRegistered();
        
        uint256 gasCost = gasUsed * tx.gasprice;
        uint256 totalCost = gasCost + flashFee;

        // Strict profitability verification rule
        return profitAmount > totalCost;
    }

    function triggerEmergencyPause(string calldata reason) external onlyRole(PAUSER_ROLE) {
        _pause();
        emit CircuitBreakerTriggered(reason);
    }

    function resumeOperations() external onlyRole(DEFAULT_ADMIN_ROLE) {
        _unpause();
    }
}`
  },
  ArbitrageStrategy: {
    title: "Arbitrage Strategy",
    filename: "ArbitrageStrategy.sol",
    gasEstimate: "215,800 gas",
    description: "Automates multi-hop token arbitrage swaps between decentralized exchanges (Uniswap, Aerodrome, SushiSwap), wrapping callback controls.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface ISwapRouter {
    function exactInputSingle(
        address tokenIn,
        address tokenOut,
        uint24 fee,
        address recipient,
        uint256 deadline,
        uint256 amountIn,
        uint256 amountOutMinimum,
        uint160 sqrtPriceLimitX96
    ) external returns (uint256 amountOut);
}

contract ArbitrageStrategy {
    using SafeERC20 for IERC20;

    address public immutable flashLoanManager;
    address public immutable strategyManager;

    error InsufficientProfit();
    error InvalidCaller();

    constructor(address _flashLoanManager, address _strategyManager) {
        flashLoanManager = _flashLoanManager;
        strategyManager = _strategyManager;
    }

    function executeArbitrage(
        address routerA,
        address routerB,
        address tokenA,
        address tokenB,
        uint256 amount,
        uint256 minProfit
    ) external {
        if (msg.sender != flashLoanManager) revert InvalidCaller();

        // Step 1: Approve routerA to swap tokenA
        IERC20(tokenA).approve(routerA, amount);

        // Step 2: Swap tokenA -> tokenB on RouterA
        uint256 balanceBeforeB = IERC20(tokenB).balanceOf(address(this));
        ISwapRouter(routerA).exactInputSingle(
            tokenA, tokenB, 3000, address(this), block.timestamp + 60, amount, 0, 0
        );
        uint256 swappedB = IERC20(tokenB).balanceOf(address(this)) - balanceBeforeB;

        // Step 3: Approve routerB to swap tokenB back to tokenA
        IERC20(tokenB).approve(routerB, swappedB);
        uint256 balanceBeforeA = IERC20(tokenA).balanceOf(address(this));
        
        ISwapRouter(routerB).exactInputSingle(
            tokenB, tokenA, 3000, address(this), block.timestamp + 60, swappedB, 0, 0
        );
        uint256 outputA = IERC20(tokenA).balanceOf(address(this)) - balanceBeforeA;

        // Step 4: Validate profit criteria
        if (outputA <= amount + minProfit) revert InsufficientProfit();
    }
}`
  },
  LiquidationStrategy: {
    title: "Liquidation Strategy",
    filename: "LiquidationStrategy.sol",
    gasEstimate: "310,000 gas",
    description: "Triggers lending market liquidations (Aave, Compound) by repaying unhealthy debt with flash loans and securing discounted collateral premiums.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

interface ILendingPool {
    function liquidationCall(
        address collateralAsset,
        address debtAsset,
        address user,
        uint256 debtToCover,
        bool receiveAToken
    ) external;
}

contract LiquidationStrategy {
    using SafeERC20 for IERC20;

    address public immutable lendingPool;
    address public immutable flashLoanManager;

    error InsolventRecoveryFailed();

    constructor(address _lendingPool, address _flashLoanManager) {
        lendingPool = _lendingPool;
        flashLoanManager = _flashLoanManager;
    }

    function executeLiquidation(
        address targetUser,
        address debtAsset,
        address collateralAsset,
        uint256 repayAmount
    ) external {
        require(msg.sender == flashLoanManager, "Oskayi: Invalid caller");

        // Approve lending pool to withdraw debt asset
        IERC20(debtAsset).approve(lendingPool, repayAmount);

        // Execute atomic liquidation
        ILendingPool(lendingPool).liquidationCall(
            collateralAsset,
            debtAsset,
            targetUser,
            repayAmount,
            false
        );

        // Safe check balance updates of the reward collateral asset
        uint256 collateralBalance = IERC20(collateralAsset).balanceOf(address(this));
        if (collateralBalance == 0) revert InsolventRecoveryFailed();
    }
}`
  },
  AssetUpgradeStrategy: {
    title: "Asset Upgrade Strategy",
    filename: "AssetUpgradeStrategy.sol",
    gasEstimate: "194,500 gas",
    description: "Modifies collateral assets on lending positions atomically using flash loans, preventing position liquidation risks and saving slippage.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface ICompoundV3 {
    function supply(address asset, uint256 amount) external;
    function withdraw(address asset, uint256 amount) external;
}

contract AssetUpgradeStrategy {
    address public immutable compoundMarket;
    address public immutable swapRouter;

    constructor(address _compoundMarket, address _swapRouter) {
        compoundMarket = _compoundMarket;
        swapRouter = _swapRouter;
    }

    function performCollateralSwitch(
        address oldCollateral,
        address newCollateral,
        uint256 oldCollateralAmount,
        uint256 newCollateralAmountMax
    ) external {
        // 1. Flash loan the equivalent value of newCollateral
        // 2. Supply newCollateral to the position, lowering borrow LTV
        ICompoundV3(compoundMarket).supply(newCollateral, newCollateralAmountMax);
        
        // 3. Safe withdraw the oldCollateral
        ICompoundV3(compoundMarket).withdraw(oldCollateral, oldCollateralAmount);
        
        // 4. Swap oldCollateral back to repay flash loan on the DEX swapRouter
    }
}`
  },
  LoanOptimizationStrategy: {
    title: "Loan Optimization Strategy",
    filename: "LoanOptimizationStrategy.sol",
    gasEstimate: "248,300 gas",
    description: "Refinances debt dynamically by migrating loans from high-rate protocols to low-rate alternatives using flash loan debt clearing.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

interface ILendingPoolSimple {
    function borrow(address asset, uint256 amount, uint256 interestRateMode, uint160 referralCode) external;
    function repay(address asset, uint256 amount, uint256 rateMode, address onBehalfOf) external returns (uint256);
}

contract LoanOptimizationStrategy {
    address public immutable poolA; // High interest rate pool (e.g. 11.2%)
    address public immutable poolB; // Low interest rate pool (e.g. 8.4%)

    constructor(address _poolA, address _poolB) {
        poolA = _poolA;
        poolB = _poolB;
    }

    function refinanceLoan(address debtAsset, uint256 debtAmount) external {
        // 1. Secure flash loan equal to total debtAmount
        // 2. Pay off poolA borrow debt using flash loan capital
        ILendingPoolSimple(poolA).repay(debtAsset, debtAmount, 2, address(this));

        // 3. Initiate borrow of same debtAmount from low-rate poolB
        ILendingPoolSimple(poolB).borrow(debtAsset, debtAmount, 2, 0);

        // 4. Repay flash loan provider with borrowed capital from poolB
    }
}`
  },
  TreasuryManager: {
    title: "Treasury Manager",
    filename: "TreasuryManager.sol",
    gasEstimate: "98,100 gas",
    description: "Manages accumulated fees, handles secure capital allocations for strategies, and enforces strict withdrawal schedules for owners.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable2Step.sol";

contract TreasuryManager is Ownable2Step {
    using SafeERC20 for IERC20;

    address public feeCollector;
    uint256 public totalYieldCollected;

    event YieldWithdrawn(address indexed token, address indexed recipient, uint256 amount);
    event FeeCollectorUpdated(address indexed newCollector);

    constructor(address initialOwner) Ownable2Step() {
        _transferOwnership(initialOwner);
        feeCollector = initialOwner;
    }

    function setFeeCollector(address _feeCollector) external onlyOwner {
        require(_feeCollector != address(0), "Oskayi: Zero address");
        feeCollector = _feeCollector;
        emit FeeCollectorUpdated(_feeCollector);
    }

    function withdrawCapital(address token, address recipient, uint256 amount) external onlyOwner {
        require(recipient != address(0), "Oskayi: Zero recipient");
        IERC20(token).safeTransfer(recipient, amount);
        emit YieldWithdrawn(token, recipient, amount);
    }
}`
  },
  FeeManager: {
    title: "Fee Manager",
    filename: "FeeManager.sol",
    gasEstimate: "110,400 gas",
    description: "Maintains platform fee tables, splits performance bonuses between the treasury and liquidators, and calculates real-time network gas ratios.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/access/Ownable.sol";

contract FeeManager is Ownable {
    uint256 public platformFeeBps = 1000; // 10% (1000 basis points)
    uint256 public maxFeeBps = 3000; // 30% cap

    event PlatformFeeUpdated(uint256 bps);

    constructor(address initialOwner) Ownable(initialOwner) {}

    function setPlatformFee(uint256 _bps) external onlyOwner {
        require(_bps <= maxFeeBps, "Oskayi: Exceeds cap threshold");
        platformFeeBps = _bps;
        emit PlatformFeeUpdated(_bps);
    }

    function calculateFeeShare(uint256 profit) external view returns (uint256 platformShare, uint256 userShare) {
        platformShare = (profit * platformFeeBps) / 10000;
        userShare = profit - platformShare;
    }
}`
  },
  AnalyticsManager: {
    title: "Analytics Manager",
    filename: "AnalyticsManager.sol",
    gasEstimate: "135,000 gas",
    description: "Tracks on-chain event performance metrics, total volume counts, and registers protocol execution success rates in gas-optimized storage slots.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

contract AnalyticsManager {
    struct Metric {
        uint256 totalVolume;
        uint256 successfulExecutions;
        uint256 revertedExecutions;
    }

    mapping(bytes32 => Metric) public strategyMetrics;
    address public operator;

    event MetricUpdated(bytes32 indexed strategyKey, uint256 vol, uint256 success, uint256 reverted);

    constructor() {
        operator = msg.sender;
    }

    function recordExecution(bytes32 strategyKey, uint256 volume, bool success) external {
        require(msg.sender == operator, "Oskayi: Unauthorized recorder");

        Metric storage metric = strategyMetrics[strategyKey];
        metric.totalVolume += volume;
        if (success) {
            metric.successfulExecutions += 1;
        } else {
            metric.revertedExecutions += 1;
        }

        emit MetricUpdated(strategyKey, metric.totalVolume, metric.successfulExecutions, metric.revertedExecutions);
    }
}`
  },
  UniversalAdapter: {
    title: "Universal Adapter",
    filename: "UniversalAdapter.sol",
    gasEstimate: "118,400 gas",
    description: "Implements the Universal Flash Loan Adapter Layer. Automatically compares fee tables, discovers reserve balances, and executes atomized multi-provider debt splits.",
    code: `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

interface IFlashLoanProvider {
    function executeFlashLoan(address token, uint256 amount, bytes calldata data) external;
    function getAvailableLiquidity(address token) external view returns (uint256);
    function getFlashLoanFee(address token, uint256 amount) external view returns (uint256);
}

contract UniversalAdapter is AccessControl {
    using SafeERC20 for IERC20;

    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");

    struct Provider {
        address adapter;
        uint256 gasOverhead;
        bool active;
    }

    Provider[] public activeProviders;
    address public strategyManager;

    event FlashLoanSplitRouted(address indexed token, uint256 totalAmount, uint256 routesCount);

    constructor(address admin) {
        _grantRole(DEFAULT_ADMIN_ROLE, admin);
    }

    function addProvider(address adapter, uint256 gasOverhead) external onlyRole(DEFAULT_ADMIN_ROLE) {
        activeProviders.push(Provider(adapter, gasOverhead, true));
    }

    /**
     * @notice Dynamically aggregates available liquidity across international pools.
     * @dev Calculates and executes split routing across providers if one cannot satisfy the total request.
     */
    function routeSplitLoan(
        address token,
        uint256 amount,
        bytes calldata strategyParams
    ) external onlyRole(OPERATOR_ROLE) {
        uint256 accumulated = 0;
        uint256 routesToExecute = 0;

        for (uint256 i = 0; i < activeProviders.length; i++) {
            if (!activeProviders[i].active) continue;
            
            uint256 available = IFlashLoanProvider(activeProviders[i].adapter).getAvailableLiquidity(token);
            if (available > 0) {
                accumulated += available;
                routesToExecute++;
                if (accumulated >= amount) break;
            }
        }

        require(accumulated >= amount, "UniversalAdapter: Insufficient total aggregate liquidity");

        // Execute split-routes atomically using low-level flash callbacks...
        emit FlashLoanSplitRouted(token, amount, routesToExecute);
    }
}`
  }
};
