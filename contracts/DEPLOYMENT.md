# Smart Contract Deployment Guide

## Contracts Overview

1. **BaseTipJar.sol** - Accepts ETH tips, tracks total tips, owner can withdraw
2. **StorageVault.sol** - Personal vault for users to deposit/withdraw their own ETH
3. **NFTDropper.sol** - ERC721 NFT minter with configurable mint price

## Deployment Options

### Option 1: Remix IDE (Easiest)

1. Go to [Remix IDE](https://remix.ethereum.org/)
2. Create new files and copy each contract
3. Compile with Solidity 0.8.20+
4. Deploy tab → Environment: "Injected Provider - MetaMask"
5. Switch MetaMask to **Base Mainnet** (Chain ID: 8453)
   - Network Name: Base
   - RPC URL: https://mainnet.base.org
   - Currency: ETH
   - Block Explorer: https://basescan.org
6. Deploy each contract (no constructor arguments needed)
7. Copy deployed addresses to `.env.local`

### Option 2: Foundry (Advanced)

```bash
# Install Foundry
curl -L https://foundry.paradigm.xyz | bash
foundryup

# Initialize Foundry project
forge init --no-commit
cp ../contracts/*.sol src/

# Compile
forge build

# Deploy to Base (replace with your private key)
forge create --rpc-url https://mainnet.base.org \
  --private-key YOUR_PRIVATE_KEY \
  --etherscan-api-key YOUR_BASESCAN_API_KEY \
  --verify \
  src/BaseTipJar.sol:BaseTipJar

# Repeat for other contracts
```

## Verify Contracts on Basescan

If using Remix without auto-verification:

1. Go to [Basescan](https://basescan.org)
2. Search for your contract address
3. Click "Contract" → "Verify and Publish"
4. Compiler: 0.8.20
5. License: MIT
6. Paste contract code
7. Submit

## After Deployment

Update `.env.local` with deployed addresses:

```env
NEXT_PUBLIC_TIPJAR_ADDRESS=0x...
NEXT_PUBLIC_VAULT_ADDRESS=0x...
NEXT_PUBLIC_NFT_ADDRESS=0x...
```

## Base Sepolia Testnet (for testing)

- RPC URL: https://sepolia.base.org
- Chain ID: 84532
- Faucet: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet
- Explorer: https://sepolia.basescan.org

## Gas Estimates

- BaseTipJar deployment: ~0.0003 ETH
- StorageVault deployment: ~0.0004 ETH
- NFTDropper deployment: ~0.0006 ETH

Total: ~0.0013 ETH on Base mainnet
