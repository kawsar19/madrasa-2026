'use client';

import React, { useState, useEffect } from 'react';
import { subscriptionAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface SubscriptionStatus {
  madrasa_id: number;
  madrasa_name: string;
  subscription_plan: string;
  subscription_expires_at: string | null;
  status: 'active' | 'expired' | 'expiring_soon';
  days_remaining: number | null;
  is_expired: boolean;
  created_at: string;
}

const SubscriptionStatus: React.FC = () => {
  const { user } = useAuth();
  const [subscriptionStatus, setSubscriptionStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      if (!user?.madrasa_id) {
        setLoading(false);
        return;
      }

      try {
        const response = await subscriptionAPI.getStatus(user.madrasa_id);
        setSubscriptionStatus(response.data.data);
      } catch (err: any) {
        setError(err.response?.data?.message || 'Failed to fetch subscription status');
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptionStatus();
  }, [user?.madrasa_id]);

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="h-3 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 text-sm">{error}</p>
      </div>
    );
  }

  if (!subscriptionStatus) {
    return null;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'expired':
        return 'text-red-600 bg-red-100';
      case 'expiring_soon':
        return 'text-yellow-600 bg-yellow-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'active':
        return 'Active';
      case 'expired':
        return 'Expired';
      case 'expiring_soon':
        return 'Expiring Soon';
      default:
        return 'Unknown';
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'No expiry date';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">Subscription Status</h3>
        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(subscriptionStatus.status)}`}>
          {getStatusText(subscriptionStatus.status)}
        </span>
      </div>
      
      <div className="space-y-3">
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Plan:</span>
          <span className="text-sm font-medium text-gray-900 capitalize">
            {subscriptionStatus.subscription_plan}
          </span>
        </div>
        
        <div className="flex justify-between">
          <span className="text-sm text-gray-600">Expires:</span>
          <span className="text-sm font-medium text-gray-900">
            {formatDate(subscriptionStatus.subscription_expires_at)}
          </span>
        </div>
        
        {subscriptionStatus.days_remaining !== null && (
          <div className="flex justify-between">
            <span className="text-sm text-gray-600">Days Remaining:</span>
            <span className={`text-sm font-medium ${
              subscriptionStatus.days_remaining <= 0 
                ? 'text-red-600' 
                : subscriptionStatus.days_remaining <= 7 
                  ? 'text-yellow-600' 
                  : 'text-green-600'
            }`}>
              {subscriptionStatus.days_remaining <= 0 
                ? 'Expired' 
                : `${subscriptionStatus.days_remaining} days`
              }
            </span>
          </div>
        )}
      </div>
      
      {subscriptionStatus.is_expired && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-sm text-red-600">
            ⚠️ Your subscription has expired. Please contact your madrasa administrator to renew.
          </p>
        </div>
      )}
      
      {subscriptionStatus.status === 'expiring_soon' && (
        <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-md">
          <p className="text-sm text-yellow-600">
            ⚠️ Your subscription will expire soon. Please contact your madrasa administrator to renew.
          </p>
        </div>
      )}
    </div>
  );
};

export default SubscriptionStatus;
