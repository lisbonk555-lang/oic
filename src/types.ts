export interface Transaction {
  id: string;
  timestamp: string;
  strategyId: string;
  strategyName: string;
  chain: 'Base' | 'Ethereum' | 'Arbitrum' | 'Optimism';
  status: 'SUCCESS' | 'REVERTED';
  volume: number; // in USD
  flashLoanFee: number;
  gasCost: number;
  platformFee: number;
  netProfit: number;
  routeDetails: string[];
  revertReason?: string;
}

export interface SystemStats {
  totalVolume: number;
  totalRevenue: number;
  totalProfit: number;
  totalLiquidity: number;
  activeUsers: number;
  successfulTx: number;
  failedTx: number;
}

export interface Strategy {
  id: string;
  name: string;
  tagline: string;
  description: string;
  benefits: string[];
  type: 'smart-trading' | 'risk-recovery' | 'asset-upgrade' | 'loan-optimization';
  status: 'active' | 'paused';
}

export interface Provider {
  id: string;
  name: string;
  type: 'Aave V3' | 'Balancer' | 'ERC3156' | 'Uniswap V3';
  feeRate: number; // e.g., 0.0009 for Aave (0.09%)
  active: boolean;
  liquidity?: number;
  executionCostUsd?: number;
  supportedAssets?: string[];
}

export interface Dex {
  id: string;
  name: string;
  active: boolean;
  feeRate: number; // swap fee
}

export interface MarketOpportunity {
  id: string;
  strategyType: string;
  asset: string;
  venueA: string;
  venueB: string;
  priceA: number;
  priceB: number;
  spread: number; // percentage
  estimatedProfit: number;
}
