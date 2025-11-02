'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { formatEther } from 'viem'
import toast from 'react-hot-toast'
import { NFT_ADDRESS, NFT_ABI } from '@/lib/contracts'

export function NFTDropper() {
  const [quantity, setQuantity] = useState(1)
  const { address, isConnected, chain } = useAccount()

  // Read mint price
  const { data: mintPrice } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'mintPrice',
    query: {
      enabled: !!NFT_ADDRESS ,
    }
  })

  // Read total minted
  const { data: totalMinted, refetch: refetchMinted } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'totalMinted',
    query: {
      enabled: !!NFT_ADDRESS ,
    }
  })

  // Read max supply
  const { data: maxSupply } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'maxSupply',
    query: {
      enabled: !!NFT_ADDRESS ,
    }
  })

  // Read user's balance
  const { data: userBalance, refetch: refetchBalance } = useReadContract({
    address: NFT_ADDRESS,
    abi: NFT_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    query: {
      enabled: !!NFT_ADDRESS  && !!address,
    }
  })

  // Mint NFT
  const {
    data: mintHash,
    writeContract: mint,
    isPending: isMintPending,
    error: mintError
  } = useWriteContract()

  const { isLoading: isMintConfirming, isSuccess: isMintSuccess } = useWaitForTransactionReceipt({
    hash: mintHash,
  })

  useEffect(() => {
    if (isMintSuccess) {
      toast.success(`Successfully minted ${quantity} NFT${quantity > 1 ? 's' : ''}! 🎉`)
      refetchMinted()
      refetchBalance()
      setQuantity(1)
    }
  }, [isMintSuccess, refetchMinted, refetchBalance, quantity])

  useEffect(() => {
    if (mintError) {
      toast.error(mintError.message.split('\n')[0])
    }
  }, [mintError])

  const handleMint = () => {
    if (!NFT_ADDRESS) {
      toast.error('Contract not deployed. Please deploy contracts first.')
      return
    }

    if (!mintPrice) {
      toast.error('Unable to fetch mint price')
      return
    }

    try {
      if (quantity === 1) {
        mint({
          address: NFT_ADDRESS,
          abi: NFT_ABI,
          functionName: 'mint',
          value: mintPrice as bigint,
        })
      } else {
        const totalPrice = (mintPrice as bigint) * BigInt(quantity)
        mint({
          address: NFT_ADDRESS,
          abi: NFT_ABI,
          functionName: 'mintMultiple',
          args: [BigInt(quantity)],
          value: totalPrice,
        })
      }
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const getBasescanUrl = (txHash: string) => {
    const baseUrl = chain?.id === 8453 ? 'https://basescan.org' : 'https://sepolia.basescan.org'
    return `${baseUrl}/tx/${txHash}`
  }

  const getMintedPercentage = () => {
    if (!totalMinted || !maxSupply) return 0
    return (Number(totalMinted) / Number(maxSupply)) * 100
  }

  if (!isConnected) {
    return (
      <div className="text-center p-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl border-2 border-green-200">
        <div className="text-6xl mb-4">🎨</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Connect your wallet to mint NFTs on Base</p>
      </div>
    )
  }

  if (!NFT_ADDRESS) {
    return (
      <div className="text-center p-8 bg-yellow-50 rounded-2xl border-2 border-yellow-200">
        <div className="text-6xl mb-4">⚠️</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Contracts Not Deployed</h2>
        <p className="text-gray-600 mb-4">Please deploy the smart contracts first</p>
        <a
          href="/DEPLOY_CONTRACTS.md"
          className="text-blue-600 hover:underline font-semibold"
          target="_blank"
        >
          View Deployment Guide →
        </a>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Collection Stats Card */}
      <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="text-center">
          <div className="text-6xl mb-4">🖼️</div>
          <h2 className="text-xl font-semibold mb-2 opacity-90">Base Builder NFT</h2>
          <div className="text-4xl font-bold mb-4">
            {totalMinted?.toString() || '0'} / {maxSupply?.toString() || '10,000'}
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-white/20 rounded-full h-3 mb-3">
            <div
              className="bg-white rounded-full h-3 transition-all duration-500"
              style={{ width: `${getMintedPercentage()}%` }}
            />
          </div>
          <p className="text-sm opacity-75">
            {getMintedPercentage().toFixed(2)}% Minted
          </p>
        </div>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">Your NFTs</p>
          <p className="text-3xl font-bold text-green-600">{userBalance?.toString() || '0'}</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow border border-gray-200">
          <p className="text-sm text-gray-600 mb-1">Mint Price</p>
          <p className="text-3xl font-bold text-gray-800">
            {mintPrice ? formatEther(mintPrice as bigint) : '0'} ETH
          </p>
        </div>
      </div>

      {/* Mint Card */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>✨</span>
          Mint NFT
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity (Max 10 per transaction)
            </label>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-xl transition-colors disabled:opacity-50"
                disabled={quantity <= 1 || isMintPending || isMintConfirming}
              >
                -
              </button>
              <input
                type="number"
                min="1"
                max="10"
                value={quantity}
                onChange={(e) => setQuantity(Math.min(10, Math.max(1, parseInt(e.target.value) || 1)))}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg text-center text-2xl font-bold focus:ring-2 focus:ring-green-500 focus:border-transparent"
                disabled={isMintPending || isMintConfirming}
              />
              <button
                onClick={() => setQuantity(Math.min(10, quantity + 1))}
                className="w-12 h-12 bg-gray-100 hover:bg-gray-200 rounded-lg font-bold text-xl transition-colors disabled:opacity-50"
                disabled={quantity >= 10 || isMintPending || isMintConfirming}
              >
                +
              </button>
            </div>
            <div className="flex gap-2 mt-2 justify-center">
              {[1, 3, 5, 10].map((num) => (
                <button
                  key={num}
                  onClick={() => setQuantity(num)}
                  className={`px-4 py-2 text-sm rounded-lg transition-colors ${
                    quantity === num
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200'
                  }`}
                  disabled={isMintPending || isMintConfirming}
                >
                  {num}
                </button>
              ))}
            </div>
          </div>

          {/* Total Cost */}
          <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex justify-between items-center">
              <span className="text-gray-600 font-medium">Total Cost:</span>
              <span className="text-2xl font-bold text-gray-800">
                {mintPrice ? formatEther((mintPrice as bigint) * BigInt(quantity)) : '0'} ETH
              </span>
            </div>
          </div>

          <button
            onClick={handleMint}
            disabled={isMintPending || isMintConfirming}
            className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-4 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg"
          >
            {isMintPending || isMintConfirming ? (
              <>
                <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full" />
                {isMintPending ? 'Confirm in wallet...' : 'Minting...'}
              </>
            ) : (
              <>
                <span>Mint {quantity} NFT{quantity > 1 ? 's' : ''}</span>
                <span>🚀</span>
              </>
            )}
          </button>

          {mintHash && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 mb-1 font-medium">Mint Transaction Submitted!</p>
              <a
                href={getBasescanUrl(mintHash)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-blue-600 hover:underline break-all"
              >
                View on Basescan →
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-200">
        <p className="text-sm text-gray-800">
          <strong>🎨 Collection Info:</strong> Each NFT is a unique Base Builder collectible stored
          permanently on the Base blockchain. Once minted, it's yours forever!
        </p>
      </div>
    </div>
  )
}
