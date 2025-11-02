'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt, usePublicClient } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import toast from 'react-hot-toast'
import { TIPJAR_ADDRESS, TIPJAR_ABI } from '@/lib/contracts'

export function TipJar() {
  const [tipAmount, setTipAmount] = useState('')
  const [recentTips, setRecentTips] = useState<any[]>([])
  const { address, isConnected, chain } = useAccount()
  const publicClient = usePublicClient()

  // Read jar balance
  const { data: jarBalance, refetch: refetchBalance } = useReadContract({
    address: TIPJAR_ADDRESS,
    abi: TIPJAR_ABI,
    functionName: 'getBalance',
    query: {
      enabled: !!TIPJAR_ADDRESS,
    }
  })

  // Read total tips
  const { data: totalTips } = useReadContract({
    address: TIPJAR_ADDRESS,
    abi: TIPJAR_ABI,
    functionName: 'getTotalTips',
    query: {
      enabled: !!TIPJAR_ADDRESS,
    }
  })

  // Write contract for sending tips
  const { data: hash, writeContract, isPending, error } = useWriteContract()

  // Wait for transaction
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  })

  // Fetch recent tips from events
  useEffect(() => {
    async function fetchRecentTips() {
      if (!publicClient || !TIPJAR_ADDRESS) return

      try {
        const logs = await publicClient.getLogs({
          address: TIPJAR_ADDRESS,
          event: {
            type: 'event',
            name: 'TipReceived',
            inputs: [
              { indexed: true, name: 'from', type: 'address' },
              { indexed: false, name: 'amount', type: 'uint256' },
              { indexed: false, name: 'timestamp', type: 'uint256' }
            ]
          },
          fromBlock: 'earliest',
          toBlock: 'latest'
        })

        const tips = logs.slice(-10).reverse().map((log: any) => ({
          from: log.args.from,
          amount: log.args.amount,
          timestamp: log.args.timestamp,
          txHash: log.transactionHash
        }))

        setRecentTips(tips)
      } catch (err) {
        console.error('Error fetching tips:', err)
      }
    }

    fetchRecentTips()
  }, [publicClient, isSuccess])

  useEffect(() => {
    if (isSuccess) {
      toast.success('Tip sent successfully! 🎉')
      refetchBalance()
      setTipAmount('')
    }
  }, [isSuccess, refetchBalance])

  useEffect(() => {
    if (error) {
      toast.error(error.message.split('\n')[0])
    }
  }, [error])

  const handleSendTip = async () => {
    if (!tipAmount || parseFloat(tipAmount) <= 0) {
      toast.error('Please enter a valid tip amount')
      return
    }

    if (!TIPJAR_ADDRESS) {
      toast.error('Contract not deployed. Please deploy contracts first.')
      return
    }

    try {
      writeContract({
        address: TIPJAR_ADDRESS,
        abi: TIPJAR_ABI,
        functionName: 'sendTip',
        value: parseEther(tipAmount),
      })
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const getBasescanUrl = (txHash: string) => {
    const baseUrl = chain?.id === 8453 ? 'https://basescan.org' : 'https://sepolia.basescan.org'
    return `${baseUrl}/tx/${txHash}`
  }

  if (!isConnected) {
    return (
      <div className="text-center p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl border-2 border-blue-200">
        <div className="text-6xl mb-4">💰</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Connect your wallet to send tips and view the jar balance</p>
      </div>
    )
  }

  if (!TIPJAR_ADDRESS) {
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
      {/* Jar Balance Card */}
      <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="text-center">
          <div className="text-6xl mb-4">🏺</div>
          <h2 className="text-xl font-semibold mb-2 opacity-90">Current Jar Balance</h2>
          <div className="text-5xl font-bold mb-2">
            {jarBalance ? formatEther(jarBalance as bigint) : '0'} ETH
          </div>
          <p className="text-sm opacity-75">
            Total Tips Received: {totalTips ? formatEther(totalTips as bigint) : '0'} ETH
          </p>
        </div>
      </div>

      {/* Send Tip Card */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>💸</span>
          Send a Tip
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount (ETH)
            </label>
            <input
              type="number"
              step="0.001"
              min="0"
              value={tipAmount}
              onChange={(e) => setTipAmount(e.target.value)}
              placeholder="0.001"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={isPending || isConfirming}
            />
            <div className="flex gap-2 mt-2">
              {['0.001', '0.01', '0.1'].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setTipAmount(amount)}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  disabled={isPending || isConfirming}
                >
                  {amount} ETH
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleSendTip}
            disabled={isPending || isConfirming || !tipAmount}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isPending || isConfirming ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                {isPending ? 'Confirm in wallet...' : 'Confirming...'}
              </>
            ) : (
              <>
                <span>Send Tip</span>
                <span>🚀</span>
              </>
            )}
          </button>

          {hash && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 mb-1 font-medium">Transaction Submitted!</p>
              <a
                href={getBasescanUrl(hash)}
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

      {/* Recent Tips */}
      {recentTips.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
          <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            <span>📜</span>
            Recent Tips
          </h3>
          <div className="space-y-2">
            {recentTips.map((tip, idx) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm font-mono text-gray-600">
                    {tip.from.slice(0, 6)}...{tip.from.slice(-4)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {new Date(Number(tip.timestamp) * 1000).toLocaleString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-green-600">
                    +{formatEther(tip.amount)} ETH
                  </p>
                  <a
                    href={getBasescanUrl(tip.txHash)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View tx
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
