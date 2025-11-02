# ⚡ Base Tip Jar

A production-ready Web3 dApp on Base chain featuring three powerful modules: **Tip Jar**, **Storage Vault**, and **NFT Dropper**. Built with deep WalletConnect integration for the WalletConnect + Base Builder program.

![Next.js](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8) ![Base](https://img.shields.io/badge/Base-Chain-0052FF)

## 🌟 Features

### 💰 Tip Jar
- Send ETH tips to a communal jar on Base chain
- Real-time balance tracking with automatic updates
- Transaction history with Basescan links
- Gas-optimized smart contract with `receive()` fallback

### 🔐 Storage Vault
- Personal ETH storage vault (each user has their own balance)
- Deposit and withdraw with flexible amounts
- View total vault ecosystem stats
- 100% secure and decentralized

### 🎨 NFT Dropper
- Mint Base Builder NFTs (ERC721)
- Adjustable quantity (1-10 per transaction)
- Real-time minting progress and supply tracking
- Configurable mint price (0.001 ETH default)

## 🚀 Tech Stack

- **Frontend**: Next.js 16 (App Router), React 18, TypeScript
- **Styling**: Tailwind CSS, responsive design
- **Web3**:
  - WalletConnect AppKit (@reown/appkit 1+)
  - Wagmi 2+ hooks for contract interactions
  - Viem for Ethereum utilities
  - @tanstack/react-query for caching
- **Blockchain**: Base Mainnet (Chain ID: 8453) / Base Sepolia (84532)
- **Smart Contracts**: Solidity 0.8.20+

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/big14way/bigjar.git
cd bigjar

# Install dependencies
npm install

# Copy environment variables
cp .env.local.example .env.local

# Update .env.local with your values:
# - WalletConnect Project ID (already configured)
# - Contract addresses (after deployment)
```

## 🔧 Smart Contract Deployment

### Option 1: Remix IDE (Recommended)

1. Visit [Remix IDE](https://remix.ethereum.org/)
2. Create 3 files: `BaseTipJar.sol`, `StorageVault.sol`, `NFTDropper.sol`
3. Copy contract code from [contracts/](./contracts/) folder
4. Compile with Solidity 0.8.20+
5. Deploy to Base Mainnet using MetaMask:
   - Network: Base
   - RPC: https://mainnet.base.org
   - Chain ID: 8453
6. Copy deployed addresses to `.env.local`:

```env
NEXT_PUBLIC_TIPJAR_ADDRESS=0xYourTipJarAddress
NEXT_PUBLIC_VAULT_ADDRESS=0xYourVaultAddress
NEXT_PUBLIC_NFT_ADDRESS=0xYourNFTAddress
```

### Option 2: Foundry CLI

```bash
cd contracts
forge create --rpc-url https://mainnet.base.org \
  --private-key YOUR_PRIVATE_KEY \
  --etherscan-api-key YOUR_BASESCAN_API_KEY \
  --verify \
  src/BaseTipJar.sol:BaseTipJar
```

📖 Full deployment guide: [DEPLOY_CONTRACTS.md](./DEPLOY_CONTRACTS.md)

## 🏃 Running Locally

```bash
# Development server
npm run dev

# Open http://localhost:3000
```

## 🏗️ Build & Deploy

### Build for Production

```bash
npm run build
npm start
```

### Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Add environment variables in Vercel dashboard:
# Settings → Environment Variables
# - NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID
# - NEXT_PUBLIC_TIPJAR_ADDRESS
# - NEXT_PUBLIC_VAULT_ADDRESS
# - NEXT_PUBLIC_NFT_ADDRESS
```

## 🎯 Usage

### 1. Connect Wallet
Click "Connect Wallet" → Choose wallet provider (MetaMask, WalletConnect, etc.)

### 2. Switch to Base Chain
If prompted, approve network switch to Base Mainnet (8453)

### 3. Interact with Features

**Tip Jar**:
- Enter amount → Click "Send Tip"
- View recent tips and transaction history

**Storage Vault**:
- Deposit: Enter amount → "Deposit"
- Withdraw: Enter amount → "Withdraw" or "Withdraw All"

**NFT Dropper**:
- Select quantity (1-10)
- Click "Mint NFT"
- View your NFT balance

## 🔐 Security Features

- ✅ Input validation (min/max amounts, no zero values)
- ✅ Gas estimation and error handling
- ✅ Transaction status tracking (pending, confirming, success)
- ✅ Network mismatch detection
- ✅ Offline detection
- ✅ Mobile QR code support for WalletConnect
- ✅ Environment variable protection (.gitignore)

## 📱 Mobile Support

The app is fully responsive and supports mobile wallets via WalletConnect:
- MetaMask Mobile
- Trust Wallet
- Rainbow Wallet
- Coinbase Wallet

## 🛠️ Project Structure

```
bigjar/
├── app/
│   ├── layout.tsx          # Root layout with Web3Provider
│   ├── page.tsx            # Main page with tabs
│   └── globals.css         # Global styles
├── components/
│   ├── TipJar.tsx          # Tip Jar feature
│   ├── StorageVault.tsx    # Vault feature
│   └── NFTDropper.tsx      # NFT minting feature
├── context/
│   └── Web3Provider.tsx    # WalletConnect AppKit setup
├── lib/
│   ├── web3-config.ts      # Wagmi config
│   └── contracts.ts        # ABIs and addresses
├── contracts/
│   ├── BaseTipJar.sol      # Tip jar contract
│   ├── StorageVault.sol    # Vault contract
│   └── NFTDropper.sol      # NFT minter contract
└── .env.local              # Environment variables (not committed)
```

## 🌐 Environment Variables

```env
# WalletConnect Project ID
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_project_id

# Contract Addresses (Base Mainnet)
NEXT_PUBLIC_TIPJAR_ADDRESS=0x...
NEXT_PUBLIC_VAULT_ADDRESS=0x...
NEXT_PUBLIC_NFT_ADDRESS=0x...
```

## 🧪 Testing

```bash
# Run local dev server
npm run dev

# Test features:
# 1. Connect wallet with test account
# 2. Switch to Base Sepolia testnet
# 3. Deploy contracts to testnet
# 4. Test all three features
# 5. Verify transactions on Sepolia Basescan
```

## 📄 Smart Contracts

### BaseTipJar
- **Purpose**: Communal tip jar
- **Functions**: `sendTip()`, `getBalance()`, `withdraw()` (owner only)
- **Events**: `TipReceived`, `Withdrawal`

### StorageVault
- **Purpose**: Personal ETH storage per user
- **Functions**: `deposit()`, `withdraw()`, `withdrawAll()`, `getMyBalance()`
- **Events**: `Deposit`, `Withdrawal`

### NFTDropper
- **Purpose**: ERC721 NFT minting
- **Functions**: `mint()`, `mintMultiple()`, `totalMinted()`, `balanceOf()`
- **Config**: 10,000 max supply, 0.001 ETH mint price
- **Events**: `Transfer`, `Minted`

## 🐛 Troubleshooting

**"Contract not deployed"**:
- Deploy contracts first (see [DEPLOY_CONTRACTS.md](./DEPLOY_CONTRACTS.md))
- Update `.env.local` with addresses

**"Wrong network"**:
- Click "Switch to Base" button
- Or manually switch MetaMask to Base (Chain ID: 8453)

**"Insufficient funds"**:
- Ensure you have enough ETH on Base
- Bridge ETH to Base: https://bridge.base.org

**"Transaction failed"**:
- Check gas settings
- Ensure sufficient balance
- View error on Basescan

## 🤝 Contributing

Contributions welcome! Please:
1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Open a Pull Request

## 📜 License

MIT License - see [LICENSE](./LICENSE)

## 🔗 Links

- **Live Demo**: https://bigjar.vercel.app (after deployment)
- **GitHub**: https://github.com/big14way/bigjar
- **Basescan**: https://basescan.org
- **Base Docs**: https://docs.base.org
- **WalletConnect**: https://walletconnect.com

## 🏆 WalletConnect + Base Builder Program

This project showcases deep WalletConnect integration on Base chain:
- ✅ Multi-wallet support (MetaMask, WalletConnect, mobile wallets)
- ✅ Seamless Base chain switching
- ✅ Transaction status handling
- ✅ Error recovery and user feedback
- ✅ Mobile QR code scanning
- ✅ Session persistence with cookie storage
- ✅ Gas estimation and optimization

---

**Built with ❤️ for the Base ecosystem**
