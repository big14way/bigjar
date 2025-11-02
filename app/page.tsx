'use client'

import { useState } from 'react'
import { useAccount, useDisconnect, useSwitchChain } from 'wagmi'
import { useAppKit } from '@reown/appkit/react'
import { TipJar } from '@/components/TipJar'
import { StorageVault } from '@/components/StorageVault'
import { NFTDropper } from '@/components/NFTDropper'
import { formatEther } from 'viem'
import { useBalance } from 'wagmi'

type Tab = 'tipjar' | 'vault' | 'nft'

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('tipjar')
  const { address, isConnected, chain } = useAccount()
  const { disconnect } = useDisconnect()
  const { open } = useAppKit()
  const { switchChain } = useSwitchChain()

  const { data: balance } = useBalance({
    address: address,
  })

  const isWrongChain = chain && chain.id !== 8453 && chain.id !== 84532

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="text-3xl">⚡</div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Base Tip Jar
                </h1>
                <p className="text-xs text-gray-500">Powered by WalletConnect & Base</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isConnected && address ? (
                <>
                  <div className="hidden sm:block text-right">
                    <p className="text-sm font-medium text-gray-700">
                      {balance ? `${parseFloat(formatEther(balance.value)).toFixed(4)} ETH` : '0 ETH'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {address.slice(0, 6)}...{address.slice(-4)}
                    </p>
                  </div>
                  <button
                    onClick={() => disconnect()}
                    className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg font-medium transition-colors text-sm"
                  >
                    Disconnect
                  </button>
                </>
              ) : (
                <button
                  onClick={() => open()}
                  className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all shadow-md hover:shadow-lg"
                >
                  Connect Wallet
                </button>
              )}
            </div>
          </div>

          {/* Chain Warning */}
          {isWrongChain && (
            <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <p className="text-sm text-yellow-800 font-medium">
                  Please switch to Base Mainnet or Base Sepolia
                </p>
              </div>
              <button
                onClick={() => switchChain({ chainId: 8453 })}
                className="px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                Switch to Base
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="mb-8 bg-white rounded-xl p-2 shadow-md border border-gray-200 inline-flex gap-2">
          <button
            onClick={() => setActiveTab('tipjar')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'tipjar'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="mr-2">💰</span>
            Tip Jar
          </button>
          <button
            onClick={() => setActiveTab('vault')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'vault'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="mr-2">🔐</span>
            Storage Vault
          </button>
          <button
            onClick={() => setActiveTab('nft')}
            className={`px-6 py-3 rounded-lg font-semibold transition-all ${
              activeTab === 'nft'
                ? 'bg-green-600 text-white shadow-md'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span className="mr-2">🎨</span>
            NFT Dropper
          </button>
        </div>

        {/* Tab Content */}
        <div className="max-w-2xl">
          {activeTab === 'tipjar' && <TipJar />}
          {activeTab === 'vault' && <StorageVault />}
          {activeTab === 'nft' && <NFTDropper />}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center space-y-4">
            <div className="flex justify-center gap-6 text-sm">
              <a
                href="https://basescan.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Basescan
              </a>
              <a
                href="https://base.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Base Docs
              </a>
              <a
                href="https://github.com/big14way/bigjar"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                GitHub
              </a>
            </div>
            <p className="text-sm text-gray-500">
              Built with Next.js, WalletConnect, and Wagmi on Base chain 🚀
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
