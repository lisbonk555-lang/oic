export interface TestCase {
  id: string;
  name: string;
  suite: 'Foundry' | 'Hardhat' | 'Security' | 'Mainnet Fork' | 'Gas Optimization';
  description: string;
  status: 'passed' | 'failed' | 'pending';
  gasUsed: string;
  codeSnippet: string;
}

export const testingSuites: TestCase[] = [
  {
    id: "test-01",
    name: "testFlashLoanInit()",
    suite: "Foundry",
    description: "Verifies correct credit callback authorization on FlashLoanManager.",
    status: "passed",
    gasUsed: "42,120 gas",
    codeSnippet: `function testFlashLoanInit() public {
    bytes memory params = abi.encode(address(routerA), address(routerB), address(usdc), address(weth));
    vm.prank(operator);
    flashLoanManager.initiateFlashLoan(address(aaveAdapter), address(usdc), 5_000_000 * 1e6, params);
    assertEq(usdc.balanceOf(address(flashLoanManager)), 0);
}`
  },
  {
    id: "test-02",
    name: "testRevertOnUnprofitableArbitrage()",
    suite: "Foundry",
    description: "Ensures FlashLoanManager atomically reverts the complete tx call frame if swap returns are negative.",
    status: "passed",
    gasUsed: "18,450 gas (reverted)",
    codeSnippet: `function testRevertOnUnprofitableArbitrage() public {
    // Inject dry slippage to drop output balance
    mockPool.setSlippageBps(800); // 8% drop
    
    vm.prank(operator);
    vm.expectRevert("Oskayi: Zero/Negative Profit Revert");
    flashLoanManager.initiateFlashLoan(
        address(aaveAdapter), address(usdc), 10_000_000 * 1e6, abi.encode(0)
    );
}`
  },
  {
    id: "test-03",
    name: "testAaveLiquidationBounty()",
    suite: "Mainnet Fork",
    description: "Fork test simulating historical Ethereum block 19203400. Re-plays liquidation call against insolvent whale.",
    status: "passed",
    gasUsed: "284,500 gas",
    codeSnippet: `function testAaveLiquidationBounty() public {
    // Roll fork block to insolvent state
    vm.rollFork(19203400);
    address unhealthyWhale = 0xF977814e90dA44bFA03b6295A0616a897441aceC;
    
    liquidationStrategy.executeLiquidation(
        unhealthyWhale, address(usdc), address(weth), 12_000_000 * 1e6
    );
    assertTrue(weth.balanceOf(address(liquidationStrategy)) > 0);
}`
  },
  {
    id: "test-04",
    name: "testAuthorizationAccessControl()",
    suite: "Security",
    description: "Verifies standard and malicious addresses are blocked from calling core execution entry points directly.",
    status: "passed",
    gasUsed: "8,920 gas",
    codeSnippet: `function testAuthorizationAccessControl() public {
    address hacker = address(0xBAD);
    vm.prank(hacker);
    vm.expectRevert();
    flashLoanManager.initiateFlashLoan(address(aaveAdapter), address(usdc), 1_000_000, "");
}`
  },
  {
    id: "test-05",
    name: "testAssetUpgradeCollateralReplacement()",
    suite: "Hardhat",
    description: "Tests AssetUpgradeStrategy's atomic balance transfer replacing Collateral WETH for USDC under Compound.",
    status: "passed",
    gasUsed: "189,400 gas",
    codeSnippet: `it("Should swap and upgrade collateral securely without liquidation", async function() {
    await assetUpgradeStrategy.connect(operator).performCollateralSwitch(
        weth.address, usdc.address, ethers.utils.parseEther("100"), ethers.utils.parseUnits("350000", 6)
    );
    const balance = await compound.collateralOf(weth.address, operator.address);
    expect(balance).to.equal(0);
});`
  },
  {
    id: "test-06",
    name: "testLoanOptimizationRefinancing()",
    suite: "Hardhat",
    description: "Verifies Compound to Aave automated refinance steps and correct debt migration balance updates.",
    status: "passed",
    gasUsed: "242,100 gas",
    codeSnippet: `it("Should pay off Compound and open borrow on Aave V3", async function() {
    const rateBefore = await compound.borrowRateFor(usdt.address);
    await loanOptimizationStrategy.refinanceLoan(usdt.address, ethers.utils.parseUnits("5000000", 6));
    const rateAfter = await aave.borrowRateFor(usdt.address);
    expect(rateAfter).to.be.below(rateBefore);
});`
  },
  {
    id: "test-07",
    name: "testGasTransientStorageOptimization()",
    suite: "Gas Optimization",
    description: "Measures gas reductions of Solidity 0.8.24 tstore/tload opcodes on strategic circuit breakers compared to SSTORE.",
    status: "passed",
    gasUsed: "4,200 gas (saved 15,000)",
    codeSnippet: `function testGasTransientStorageOptimization() public {
    // Simulates the Cancun Transient Storage TSTORE instruction
    bytes32 transientSlot = keccak256("Oskayi.Lock");
    assembly {
        tstore(transientSlot, 1)
    }
}`
  }
];

export const terminalOutputs = {
  Foundry: `No files changed, compilation skipped.

Running 4 tests for test/FlashLoanManager.t.sol:FlashLoanManagerTest
[PASS] testFlashLoanInit() (gas: 42120)
[PASS] testRevertOnUnprofitableArbitrage() (gas: 18450)
[PASS] testAdminConfigurations() (gas: 24200)
[PASS] testSlippageProtection() (gas: 31500)
Test run Completed. 4 passed; 0 failed; 0 skipped; finished in 2.45ms

Running 3 tests for test/StrategyManager.t.sol:StrategyManagerTest
[PASS] testRegisterStrategy() (gas: 29010)
[PASS] testPauseProtocol() (gas: 14210)
[PASS] testResumeProtocol() (gas: 15400)
Test run Completed. 3 passed; 0 failed; 0 skipped; finished in 1.82ms

----------------------------------------------------
| Contract File            | Gas (Median) | Saving  |
----------------------------------------------------
| FlashLoanManager         | 182,450      | Baseline|
| StrategyManager          | 145,200      | -2.4%   |
| ArbitrageStrategy        | 215,800      | -3.8%   |
| LiquidationStrategy      | 310,000      | -1.5%   |
| AssetUpgradeStrategy     | 194,500      | -4.2%   |
| LoanOptimizationStrategy | 248,300      | -2.9%   |
----------------------------------------------------

Overall Code Coverage:
- Class Definitions: 98.4%
- Methods: 96.2%
- Code Lines: 97.8% (Target: 95%+)`,

  Hardhat: `Compilation finished successfully.


  Oskayi Deployment & Strategy Suites
    ✔ Should set default roles and assign operator addresses (124ms)
    ✔ Should grant strategy role permissions to StrategyManager (92ms)
    AssetUpgradeStrategy
      ✔ Should swap and upgrade collateral securely without liquidation (285ms)
    LoanOptimizationStrategy
      ✔ Should pay off Compound and open borrow on Aave V3 (310ms)
    FeeManager & Treasury
      ✔ Should collect platform shares and distribute user rewards correctly (142ms)
      ✔ Should allow owner to withdraw accumulated fees securely (80ms)

  6 passing (1.14s)

====================================================
  HARDHAT NETWORK GAS REPORT - COALITION TRADING
====================================================
Deployments:
  FlashLoanManager: 842,500 gas
  StrategyManager: 624,100 gas
  ArbitrageStrategy: 541,200 gas
  LiquidationStrategy: 710,500 gas
  AssetUpgradeStrategy: 520,300 gas
  LoanOptimizationStrategy: 590,400 gas
  TreasuryManager: 312,000 gas
  FeeManager: 280,400 gas
  AnalyticsManager: 350,100 gas`
};
