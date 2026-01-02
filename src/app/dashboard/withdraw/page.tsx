'use client';

import { useState, useEffect } from 'react';

const WithdrawPage = () => {
  const [balance, setBalance] = useState(0);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBalance = async () => {
      try {
        const response = await fetch(`/api/wallet/balance`);
        if (!response.ok) {
          throw new Error('Failed to fetch balance');
        }
        const data = await response.json();
        setBalance(data.totalBalance);
      } catch (err) {
        setError('Could not fetch balance.');
        console.error(err);
      }
    };
    fetchBalance();
  }, []);

  const handleMaxClick = () => {
    setWithdrawAmount(balance.toString());
  };

  const handleWithdraw = async () => {
    setError('');
    setMessage('');
    try {
      const response = await fetch('/api/wallet/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ withdrawAmount: parseFloat(withdrawAmount) }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Withdrawal failed');
      }

      setMessage('Withdrawal successful!');
      // Refetch balance after withdrawal
      const newBalanceResponse = await fetch(`/api/wallet/balance`);
      const newBalanceData = await newBalanceResponse.json();
      setBalance(newBalanceData.totalBalance);
      setWithdrawAmount('');

    } catch (err: any) {
      setError(err.message);
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-black text-[#E5E5E5] flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-[#0A0A0A] rounded-lg shadow-lg border border-[#D4AF37]">
        <h2 className="text-3xl font-bold mb-6 text-center text-[#D4AF37]">Withdraw Your Balance</h2>

        <div className="mb-4">
          <label htmlFor="withdrawAmount" className="block text-lg mb-2 text-gray-400">Amount to Withdraw (USDT)</label>
          <div className="relative">
            <input
              type="number"
              id="withdrawAmount"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="w-full p-3 bg-gray-900 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-[#D4AF37]"
              placeholder="0.00"
            />
            <button
              onClick={handleMaxClick}
              className="absolute inset-y-0 right-0 px-4 text-sm font-semibold bg-[#D4AF37] text-black rounded-r-md hover:bg-opacity-80 transition"
            >
              Max
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center mb-6">
          <p className="text-xl">Current Balance:</p>
          <p className="text-xl font-bold text-[#39FF14]">{balance.toFixed(2)} USDT</p>
        </div>

        {message && <p className="text-center text-[#39FF14] mb-4">{message}</p>}
        {error && <p className="text-center text-red-500 mb-4">{error}</p>}

        <button
          onClick={handleWithdraw}
          className="w-full p-3 bg-[#D4AF37] text-black rounded-md hover:bg-opacity-80 transition-colors duration-300 font-bold text-lg"
        >
          Withdraw
        </button>
      </div>
    </div>
  );
};

export default WithdrawPage;
