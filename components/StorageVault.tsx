'use client'

import { useState, useEffect } from 'react'
import { useAccount, useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { parseEther, formatEther } from 'viem'
import toast from 'react-hot-toast'
import { VAULT_ADDRESS, VAULT_ABI } from '@/lib/contracts'

export function StorageVault() {
  const [depositAmount, setDepositAmount] = useState('')
  const [withdrawAmount, setWithdrawAmount] = useState('')
  const { address, isConnected, chain } = useAccount()

  // Read user's vault balance
  const { data: vaultBalance, refetch: refetchBalance } = useReadContract({
    address: VAULT_ADDRESS,
    abi: VAULT_ABI,
    functionName: 'getMyBalance',
    query: {
      enabled: !!VAULT_ADDRESS && !!address,
    }
  })

  // Read total deposits in contract
  const { data: totalDeposits } = useReadContract({
    address: VAULT_ADDRESS,
    abi: VAULT_ABI,
    functionName: 'getTotalDeposits',
    query: {
      enabled: !!VAULT_ADDRESS,
    }
  })

  // Deposit
  const {
    data: depositHash,
    writeContract: deposit,
    isPending: isDepositPending,
    error: depositError
  } = useWriteContract()

  const { isLoading: isDepositConfirming, isSuccess: isDepositSuccess } = useWaitForTransactionReceipt({
    hash: depositHash,
  })

  // Withdraw
  const {
    data: withdrawHash,
    writeContract: withdraw,
    isPending: isWithdrawPending,
    error: withdrawError
  } = useWriteContract()

  const { isLoading: isWithdrawConfirming, isSuccess: isWithdrawSuccess } = useWaitForTransactionReceipt({
    hash: withdrawHash,
  })

  useEffect(() => {
    if (isDepositSuccess) {
      toast.success('Deposit successful! 💰')
      refetchBalance()
      setDepositAmount('')
    }
  }, [isDepositSuccess, refetchBalance])

  useEffect(() => {
    if (isWithdrawSuccess) {
      toast.success('Withdrawal successful! ✅')
      refetchBalance()
      setWithdrawAmount('')
    }
  }, [isWithdrawSuccess, refetchBalance])

  useEffect(() => {
    if (depositError) {
      toast.error(depositError.message.split('\n')[0])
    }
  }, [depositError])

  useEffect(() => {
    if (withdrawError) {
      toast.error(withdrawError.message.split('\n')[0])
    }
  }, [withdrawError])

  const handleDeposit = () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast.error('Please enter a valid deposit amount')
      return
    }

    if (!VAULT_ADDRESS) {
      toast.error('Contract not deployed. Please deploy contracts first.')
      return
    }

    try {
      deposit({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'deposit',
        value: parseEther(depositAmount),
      })
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const handleWithdraw = () => {
    if (!withdrawAmount || parseFloat(withdrawAmount) <= 0) {
      toast.error('Please enter a valid withdrawal amount')
      return
    }

    if (!VAULT_ADDRESS) {
      toast.error('Contract not deployed. Please deploy contracts first.')
      return
    }

    try {
      withdraw({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'withdraw',
        args: [parseEther(withdrawAmount)],
      })
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  const handleWithdrawAll = () => {
    if (!VAULT_ADDRESS) {
      toast.error('Contract not deployed.')
      return
    }

    if (!vaultBalance || vaultBalance === BigInt(0)) {
      toast.error('No balance to withdraw')
      return
    }

    try {
      withdraw({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: 'withdrawAll',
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
      <div className="text-center p-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl border-2 border-purple-200">
        <div className="text-6xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Connect Your Wallet</h2>
        <p className="text-gray-600">Connect your wallet to access your personal storage vault</p>
      </div>
    )
  }

  if (!VAULT_ADDRESS) {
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
      {/* Vault Balance Card */}
      <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-8 text-white shadow-xl">
        <div className="text-center">
          <div className="text-6xl mb-4">🔐</div>
          <h2 className="text-xl font-semibold mb-2 opacity-90">Your Vault Balance</h2>
          <div className="text-5xl font-bold mb-2">
            {vaultBalance ? formatEther(vaultBalance as bigint) : '0'} ETH
          </div>
          <p className="text-sm opacity-75">
            Total in All Vaults: {totalDeposits ? formatEther(totalDeposits as bigint) : '0'} ETH
          </p>
        </div>
      </div>

      {/* Deposit Card */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>📥</span>
          Deposit to Vault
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
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              placeholder="0.01"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={isDepositPending || isDepositConfirming}
            />
            <div className="flex gap-2 mt-2">
              {['0.01', '0.1', '1'].map((amount) => (
                <button
                  key={amount}
                  onClick={() => setDepositAmount(amount)}
                  className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  disabled={isDepositPending || isDepositConfirming}
                >
                  {amount} ETH
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleDeposit}
            disabled={isDepositPending || isDepositConfirming || !depositAmount}
            className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isDepositPending || isDepositConfirming ? (
              <>
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                {isDepositPending ? 'Confirm in wallet...' : 'Depositing...'}
              </>
            ) : (
              <>
                <span>Deposit</span>
                <span>💰</span>
              </>
            )}
          </button>

          {depositHash && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 mb-1 font-medium">Deposit Submitted!</p>
              <a
                href={getBasescanUrl(depositHash)}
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

      {/* Withdraw Card */}
      <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <span>📤</span>
          Withdraw from Vault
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
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              placeholder="0.01"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              disabled={isWithdrawPending || isWithdrawConfirming}
            />
            <div className="flex gap-2 mt-2">
              <button
                onClick={() => vaultBalance && setWithdrawAmount(formatEther(vaultBalance as bigint))}
                className="px-3 py-1 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                disabled={isWithdrawPending || isWithdrawConfirming || !vaultBalance}
              >
                Max
              </button>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleWithdraw}
              disabled={isWithdrawPending || isWithdrawConfirming || !withdrawAmount}
              className="flex-1 bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isWithdrawPending || isWithdrawConfirming ? (
                <>
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  {isWithdrawPending ? 'Confirm...' : 'Withdrawing...'}
                </>
              ) : (
                <>
                  <span>Withdraw</span>
                  <span>💸</span>
                </>
              )}
            </button>

            <button
              onClick={handleWithdrawAll}
              disabled={isWithdrawPending || isWithdrawConfirming || !vaultBalance || vaultBalance === BigInt(0)}
              className="bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Withdraw All
            </button>
          </div>

          {withdrawHash && (
            <div className="p-3 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm text-green-800 mb-1 font-medium">Withdrawal Submitted!</p>
              <a
                href={getBasescanUrl(withdrawHash)}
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
      <div className="bg-blue-50 rounded-xl p-4 border border-blue-200">
        <p className="text-sm text-blue-800">
          <strong>💡 How it works:</strong> Your vault is a personal storage space on the blockchain.
          Only you can withdraw your deposited ETH. It's 100% secure and decentralized.
        </p>
      </div>
    </div>
  )
}
