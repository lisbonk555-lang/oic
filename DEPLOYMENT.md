# Oskayi Instant Capital - Production Deployment Guide

This document covers the end-to-end steps required to build, test, and deploy **Oskayi Instant Capital** onto **Base Mainnet**, complete with its high-speed Node.js transaction indexing backend, local PostgreSQL ledger, and Redis cache feed.

---

## 1. Prerequisites & Environment Setup

Ensure you have the following installed locally or configured on your target cloud instance:
- **Node.js** v20+ with NPM
- **Docker** and **Docker Compose**
- **Foundry / Forge** (for compiled contract and fork testing assertions)
- **RPC Nodes** for Base Mainnet (e.g., QuickNode, Alchemy, or Infura)

Clone your repository and populate the environment configuration:
```bash
cp .env.example .env
```
Fill in the `PLATFORM_OPERATOR_PRIVATE_KEY` with your operational arbitrage hot-wallet key, and set your premium RPC endpoints.

---

## 2. Docker Multi-Container Deployment

To deploy the entire stack—including the **Universal Flash Loan Engine (Express + Vite)**, **PostgreSQL (Ledger persistence)**, and **Redis (Mempool Signal cache)**—instantly using Docker Compose, execute:

```bash
# Build and boot the stack in detached daemon mode
docker-compose up -d --build
```

### Verifying Container States
```bash
docker-compose ps
```
Your service will be listening on `http://localhost:3000`. Direct ingress reverse-proxies (like Nginx, Cloudflare Tunnels, or AWS ALB) should route public queries to port `3000`.

---

## 3. Smart Contract Verification & Mainnet Fork Testing

Our smart contracts are designed for native **Foundry (Forge)** compilation and mainnet forking tests.

### Install Foundry Dependencies
```bash
forge install OpenZeppelin/openzeppelin-contracts --no-commit
```

### Run Forked Simulation Tests
To run tests against an actual, active block of Base Mainnet to verify flash loan routing and DEX pool depth:
```bash
forge test --fork-url https://mainnet.base.org --fork-block-number 19204115 -vv
```

### Deployment Commands via Forge
Deploy the `UniversalAdapter` and `StrategyManager` to Base Mainnet using Ledger or local private key:
```bash
forge create src/contracts/UniversalAdapter.sol:UniversalAdapter \
  --rpc-url https://mainnet.base.org \
  --private-key 0xYOUR_DEPLOYER_PRIVATE_KEY \
  --verify
```

---

## 4. Vercel / Cloud Run Serverless Frontend Deployment

For teams wanting split static/serverless hosting:
- **Frontend (Vercel)**: Connect your Git repository to Vercel. Set `Framework Preset: Vite` and configure your API proxy routes.
- **Backend (Cloud Run or ECS)**: Push your Docker image to Google Container Registry (GCR) or AWS ECR, and execute as a managed service connected to an RDS PostgreSQL database and ElastiCache Redis instance.

---

## 5. Production Launch Checklist

- [ ] **Audited Codebase**: Run static analyzers (Slither & Mythril) on smart contracts.
- [ ] **Circuit Breakers Configured**: Ensure the Admin multi-sig can execute the paused state in emergencies.
- [ ] **Pool Reserves Configured**: Check that active capital providers (Aave, Balancer) have more than $100M of combined pool depth.
- [ ] **Gas Buffer Configured**: Adjust priority fees in `server.ts` to combat MEV front-runners.
- [ ] **Operator Funded**: Keep a minimum of 0.5 ETH in the hot operator wallet on Base for gas overhead.
