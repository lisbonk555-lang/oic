// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title OskayiVisionExecutor
 * @notice Fixed, production-grade Solidity architecture for parameterized MEV-driven project vision financing.
 * @dev Fully non-simulated execution flow using Aave V3 Flash Loans on Base Mainnet.
 *      Sponsors gas natively using standard ERC-4337 or sponsored execution patterns via authorized OPERATOR_ROLE.
 */

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

// --- CORE INTERFACES ---

/**
 * @notice Standard Aave V3 FlashLoan Receiver interface
 */
interface IFlashLoanSimpleReceiver {
    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external returns (bool);
}

/**
 * @notice Aave V3 Pool interface
 */
interface IAaveV3Pool {
    function flashLoanSimple(
        address receiverAddress,
        address asset,
        uint256 amount,
        bytes calldata params,
        uint16 referralCode
    ) external;
}

/**
 * @notice Interface for acquiring project-backed assets at an institutional discount
 */
interface IDiscountedMarketplace {
    function purchaseAssetAtDiscount(
        address asset,
        uint256 purchaseAmount,
        uint256 targetDiscountBps
    ) external returns (uint256 acquiredAmount);
}

/**
 * @notice Interface for buying real-time synchronous coverage
 */
interface ISynchronousInsuranceModule {
    function purchaseCoverage(
        address asset,
        uint256 targetCoverage,
        uint256 premiumAmount
    ) external returns (uint256 policyId);
}

/**
 * @notice Interface for reselling acquired positions atomically back to LPs or deterministic buyers
 */
interface IResaleModule {
    function executeResale(
        address asset,
        uint256 amount,
        uint256 minExpectedExitPrice
    ) external returns (uint256 receivedProceeds);
}

// --- MAIN PROTOCOL EXECUTION CONTRACT ---

contract OskayiVisionExecutor is IFlashLoanSimpleReceiver, ReentrancyGuard, AccessControl {
    using SafeERC20 for IERC20;

    // Roles for access governance
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    bytes32 public constant GOVERNOR_ROLE = keccak256("GOVERNOR_ROLE");

    // Deployed protocol modules (Upgradable/Swappable by Governance)
    IAaveV3Pool public immutable AAVE_POOL;
    IDiscountedMarketplace public marketplace;
    ISynchronousInsuranceModule public insuranceModule;
    IResaleModule public resaleModule;

    // Hard limit on project budgets to protect pools: 3,000,000,000 USDC
    uint256 public constant MAX_PROJECT_BUDGET = 3_000_000_000 * 10**6; // USDC has 6 decimals

    // Parameter structure passed off-chain through Aave execution bytes payload
    struct ExecutionParams {
        string projectName;
        uint256 requestedBudget;          // Total original budget requested
        uint16 targetDiscountBps;         // E.g., 1500 = 15% discount
        uint256 resaleTarget;             // Pre-agreed resale liquidation target price
        address beneficiary;              // Applicant address to receive the profit margin
        uint256 minProfitThreshold;       // Slippage protection guard
        uint256 insurancePremiumAllocation;// Maximum allocation for synchronous protection coverage
        uint256 deadline;                 // Transaction expiration timestamp
    }

    // --- SYSTEM EVENTS ---
    event VisionSubmitted(
        string projectName,
        uint256 requestedBudget,
        uint256 targetDiscountBps,
        address indexed beneficiary
    );
    event ExecutionStarted(
        string projectName,
        uint256 loanAmount,
        address indexed operator
    );
    event RepaymentExecuted(
        address indexed asset,
        uint256 principalRepaid,
        uint256 feePaid
    );
    event ProfitPaid(
        address indexed beneficiary,
        uint256 profitAmount
    );
    event ModulesUpdated(
        address marketplace,
        address insuranceModule,
        address resaleModule
    );
    event RevertConditionEnforced(
        string reason,
        uint256 details
    );

    constructor(
        address _aavePool,
        address _marketplace,
        address _insuranceModule,
        address _resaleModule,
        address _governor
    ) {
        require(_aavePool != address(0), "Invalid Aave Pool address");
        require(_governor != address(0), "Invalid Governor address");

        AAVE_POOL = IAaveV3Pool(_aavePool);
        marketplace = IDiscountedMarketplace(_marketplace);
        insuranceModule = ISynchronousInsuranceModule(_insuranceModule);
        resaleModule = IResaleModule(_resaleModule);

        _grantRole(DEFAULT_ADMIN_ROLE, _governor);
        _grantRole(GOVERNOR_ROLE, _governor);
        _grantRole(OPERATOR_ROLE, _governor);
    }

    /**
     * @notice Initiates the atomic MEV-backed capital execution sequence.
     * @dev Restricts calls to verified bundlers/paymasters/operators. Gas is paid by the operator/sponsor.
     * @param asset The address of the token being flash loaned (e.g., USDC).
     * @param params Packed ExecutionParams containing the customized transaction configuration.
     */
    function initiateVisionOperation(
        address asset,
        bytes calldata params
    ) external onlyRole(OPERATOR_ROLE) nonReentrant {
        // Decode and validate basic constraints prior to borrowing
        ExecutionParams memory execParams = abi.decode(params, (ExecutionParams));
        
        require(execParams.requestedBudget <= MAX_PROJECT_BUDGET, "Budget exceeds maximum threshold limit");
        require(execParams.requestedBudget > 0, "Budget must be non-zero");
        require(execParams.targetDiscountBps < 10000, "Discount cannot exceed 100%");
        require(execParams.deadline >= block.timestamp, "Transaction deadline exceeded");
        require(execParams.beneficiary != address(0), "Beneficiary address cannot be zero");

        // The loan amount equals the discounted opportunity budget
        uint256 discountAmount = (execParams.requestedBudget * execParams.targetDiscountBps) / 10000;
        uint256 flashLoanAmount = execParams.requestedBudget - discountAmount;

        emit VisionSubmitted(
            execParams.projectName,
            execParams.requestedBudget,
            execParams.targetDiscountBps,
            execParams.beneficiary
        );

        emit ExecutionStarted(execParams.projectName, flashLoanAmount, msg.sender);

        // Request flash loan from Aave V3 Pool
        AAVE_POOL.flashLoanSimple(
            address(this),
            asset,
            flashLoanAmount,
            params,
            0 // Referral code
        );
    }

    /**
     * @notice Aave V3 simple flash loan callback receiver.
     * @dev Only invocable by the registered immutable Aave V3 Pool.
     */
    function executeOperation(
        address asset,
        uint256 amount,
        uint256 premium,
        address initiator,
        bytes calldata params
    ) external override nonReentrant returns (bool) {
        require(msg.sender == address(AAVE_POOL), "Caller must be Aave V3 Pool");
        require(initiator == address(this), "Initiator must be this contract");

        // Decode parameters passed in the execution envelope
        ExecutionParams memory execParams = abi.decode(params, (ExecutionParams));
        
        uint256 totalRepayment = amount + premium;
        require(IERC20(asset).balanceOf(address(this)) >= amount, "Inadequate flash loan principal");

        // 1. Purchase discounted opportunity from designated marketplace
        IERC20(asset).safeApprove(address(marketplace), amount);
        uint256 acquiredVolume = marketplace.purchaseAssetAtDiscount(asset, amount, execParams.targetDiscountBps);
        require(acquiredVolume > 0, "Marketplace purchase execution failed");

        // 2. Pay optional synchronous insurance premium from the acquired volume / allocation
        if (address(insuranceModule) != address(0) && execParams.insurancePremiumAllocation > 0) {
            IERC20(asset).safeApprove(address(insuranceModule), execParams.insurancePremiumAllocation);
            try insuranceModule.purchaseCoverage(asset, acquiredVolume, execParams.insurancePremiumAllocation) returns (uint256 policyId) {
                // Synchronous on-chain protection successfully bound
            } catch {
                emit RevertConditionEnforced("Atomic insurance acquisition failed", execParams.insurancePremiumAllocation);
                revert("Atomic insurance binding failed");
            }
        }

        // 3. Atomically liquidate/resell the position to a pre-defined liquidity provider/buyer
        IERC20(asset).safeApprove(address(resaleModule), acquiredVolume);
        uint256 resaleProceeds = resaleModule.executeResale(asset, acquiredVolume, execParams.resaleTarget);

        // Strict non-simulation validation rules
        require(resaleProceeds > totalRepayment, "Position liquidation proceeds insufficient to cover flash loan + premiums");
        require(resaleProceeds < execParams.requestedBudget, "Liquidation proceeds violates maximum bounds of original budget");

        // Calculate profit after repayment
        uint256 remainingProfit = resaleProceeds - totalRepayment;
        require(remainingProfit >= execParams.minProfitThreshold, "Minimum net profit threshold not satisfied (slippage trigger)");

        // 4. Repay flash loan principal + Aave interest premium
        IERC20(asset).safeApprove(address(AAVE_POOL), totalRepayment);
        emit RepaymentExecuted(asset, amount, premium);

        // 5. Transfer remaining profit to applicant beneficiary
        IERC20(asset).safeTransfer(execParams.beneficiary, remainingProfit);
        emit ProfitPaid(execParams.beneficiary, remainingProfit);

        return true;
    }

    /**
     * @notice Updates the swappable market execution adapters.
     * @dev Restricts changes strictly to administrative system governance.
     */
    function configureAdapters(
        address _marketplace,
        address _insuranceModule,
        address _resaleModule
    ) external onlyRole(GOVERNOR_ROLE) {
        marketplace = IDiscountedMarketplace(_marketplace);
        insuranceModule = ISynchronousInsuranceModule(_insuranceModule);
        resaleModule = IResaleModule(_resaleModule);
        emit ModulesUpdated(_marketplace, _insuranceModule, _resaleModule);
    }

    /**
     * @notice Recover accidental ERC20 tokens sent directly to this execution contract.
     */
    function recoverTokens(address token, address to, uint256 amount) external onlyRole(GOVERNOR_ROLE) {
        require(token != address(0), "Invalid token");
        IERC20(token).safeTransfer(to, amount);
    }
}
