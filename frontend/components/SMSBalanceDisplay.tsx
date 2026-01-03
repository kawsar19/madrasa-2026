'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';

interface SMSBalanceDisplayProps {
  className?: string;
}

export default function SMSBalanceDisplay({ className = '' }: SMSBalanceDisplayProps) {
  const { user } = useAuth();
  const [balance, setBalance] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBalance();
  }, [user]);

  const fetchBalance = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/sms-balance?madrasa_id=${user?.madrasa_id}`,
        {
          headers: {
            'Authorization': `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBalance(data.data.sms_balance);
      }
    } catch (error) {
      console.error('Error fetching SMS balance:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={`bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg shadow-md p-4 ${className}`}>
        <div className="flex items-center space-x-3">
          <ChatBubbleLeftRightIcon className="h-8 w-8 text-white" />
          <div>
            <p className="text-sm text-blue-100">লোড হচ্ছে...</p>
          </div>
        </div>
      </div>
    );
  }

  const balanceColor = 
    balance === null ? 'gray' :
    balance === 0 ? 'red' :
    balance < 100 ? 'yellow' :
    'green';

  const gradientClass = 
    balance === null ? 'from-gray-500 to-gray-600' :
    balance === 0 ? 'from-red-500 to-red-600' :
    balance < 100 ? 'from-yellow-500 to-yellow-600' :
    'from-green-500 to-green-600';

  return (
    <div className={`bg-gradient-to-r ${gradientClass} rounded-lg shadow-md p-4 ${className}`}>
      <div className="flex items-center space-x-3">
        <div className="flex-shrink-0">
          <ChatBubbleLeftRightIcon className="h-8 w-8 text-white" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium text-white opacity-90">SMS ব্যালেন্স</p>
          <p className="text-2xl font-bold text-white">
            {balance !== null ? balance.toLocaleString('bn-BD') : 'N/A'}
          </p>
          {balance === 0 && (
            <p className="text-xs text-white opacity-75 mt-1">
              ব্যালেন্স শূন্য! SMS পাঠাতে পারবেন না
            </p>
          )}
          {balance !== null && balance > 0 && balance < 100 && (
            <p className="text-xs text-white opacity-75 mt-1">
              ব্যালেন্স কম! শীঘ্রই রিচার্জ করুন
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

