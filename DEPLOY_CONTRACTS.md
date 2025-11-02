# 🚀 Contract Deployment Guide

Follow these steps to deploy contracts to Base mainnet using Remix IDE.

## Prerequisites

1. MetaMask wallet installed
2. Base network added to MetaMask:
   - **Network Name**: Base
   - **RPC URL**: https://mainnet.base.org
   - **Chain ID**: 8453
   - **Currency Symbol**: ETH
   - **Block Explorer**: https://basescan.org

3. At least 0.002 ETH on Base mainnet for gas fees

## Step-by-Step Deployment

### 1. Open Remix IDE
Go to https://remix.ethereum.org/

### 2. Create Contract Files

Create three new files in Remix:
- `BaseTipJar.sol`
- `StorageVault.sol`
- `NFTDropper.sol`

Copy the content from `contracts/` folder for each file.

### 3. Compile Contracts

1. Click the "Solidity Compiler" tab (left sidebar)
2. Select compiler version: **0.8.20** or higher
3. Click "Compile BaseTipJar.sol"
4. Repeat for other contracts
5. Ensure no errors ✅

### 4. Deploy BaseTipJar

1. Click "Deploy & Run Transactions" tab
2. Environment: Select **"Injected Provider - MetaMask"**
3. MetaMask will pop up - switch to **Base Mainnet** (Chain ID 8453)
4. Contract: Select **"BaseTipJar"**
5. Click **"Deploy"**
6. Confirm transaction in MetaMask
7. Wait for confirmation
8. **Copy the deployed contract address** (it will appear below)

### 5. Deploy StorageVault

1. Contract: Select **"StorageVault"**
2. Click **"Deploy"**
3. Confirm in MetaMask
4. **Copy the deployed contract address**

### 6. Deploy NFTDropper

1. Contract: Select **"NFTDropper"**
2. Click **"Deploy"**
3. Confirm in MetaMask
4. **Copy the deployed contract address**

### 7. Update .env.local

Add the deployed addresses to your `.env.local` file:

```env
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=1eebe528ca0ce94a99ceaa2e915058d7

NEXT_PUBLIC_TIPJAR_ADDRESS=0xYourTipJarAddressHere
NEXT_PUBLIC_VAULT_ADDRESS=0xYourVaultAddressHere
NEXT_PUBLIC_NFT_ADDRESS=0xYourNFTAddressHere
```

### 8. Verify Contracts on Basescan (Optional but Recommended)

For each contract:
1. Go to https://basescan.org/
2. Search for your contract address
3. Click "Contract" tab
4. Click "Verify and Publish"
5. Fill in:
   - Compiler Type: Solidity (Single file)
   - Compiler Version: v0.8.20+commit...
   - License: MIT
6. Paste the contract source code
7. Click "Verify and Publish"

## Quick Test

After deployment, test each contract:

### BaseTipJar Test
```
1. In Remix, find your deployed BaseTipJar
2. Expand the contract
3. Call "getBalance" - should return 0
4. Send a small tip (0.001 ETH) using "sendTip" function
5. Call "getBalance" again - should show your tip
```

### StorageVault Test
```
1. Call "deposit" with 0.001 ETH
2. Call "getMyBalance" - should return 1000000000000000 (wei)
```

### NFTDropper Test
```
1. Call "mintPrice" - should return 1000000000000000 (0.001 ETH in wei)
2. Call "mint" with 0.001 ETH value
3. Call "balanceOf" with your address - should return 1
```

## Troubleshooting

**"Insufficient funds"**: You need more ETH on Base
**"User denied transaction"**: Approve the transaction in MetaMask
**"Network mismatch"**: Switch MetaMask to Base mainnet

## Alternative: Base Sepolia Testnet

For testing without real ETH:
- **Network Name**: Base Sepolia
- **RPC URL**: https://sepolia.base.org
- **Chain ID**: 84532
- **Faucet**: https://www.coinbase.com/faucets/base-ethereum-goerli-faucet

Deploy the same way, then update `.env.local` accordingly.

---

**After deployment, run:** `npm run dev` to test the frontend locally!
