'use client';

import React, { useState, useEffect } from 'react';
import { subscriptionAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

interface ExpiredMadrasa {
  id: number;
  name: string;
  email: string;
  subscription_plan: string;
  subscription_expires_at: string;
  days_expired: number;
  status: string;
}

interface AffectedUser {
  madrasa: {
    id: number;
    name: string;
    email: string;
    subscription_expires_at: string;
    days_expired: number;
  };
  users: Array<{
    id: number;
    name: string;
    email: string;
    role: string;
  }>;
  user_count: number;
}

const SubscriptionsPage: React.FC = () => {
  const { user } = useAuth();
  const [expiredMadrasas, setExpiredMadrasas] = useState<ExpiredMadrasa[]>([]);
  const [affectedUsers, setAffectedUsers] = useState<AffectedUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'expired' | 'users'>('expired');
  const [extensionDays, setExtensionDays] = useState<{ [key: number]: number }>({});

  useEffect(() => {
    if (user?.role === 'super_admin') {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [user?.role]);

  const fetchData = async () => {
    try {
      const [expiredResponse, usersResponse] = await Promise.all([
        subscriptionAPI.getExpired(),
        subscriptionAPI.getExpiredUsers()
      ]);
      
      setExpiredMadrasas(expiredResponse.data.data);
      setAffectedUsers(usersResponse.data.data);
    } catch (error) {
      console.error('Error fetching subscription data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleExtendSubscription = async (madrasaId: number) => {
    const days = extensionDays[madrasaId];
    if (!days || days <= 0) {
      alert('Please enter valid extension days');
      return;
    }

    try {
      await subscriptionAPI.extendSubscription(madrasaId, days);
      alert(`Subscription extended by ${days} days successfully`);
      fetchData(); // Refresh data
      setExtensionDays(prev => ({ ...prev, [madrasaId]: 0 }));
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to extend subscription');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (user?.role !== 'super_admin') {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Access Denied</h2>
          <p className="text-red-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Subscription Management</h1>
        <p className="text-gray-600">Manage expired subscriptions and affected users</p>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('expired')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'expired'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Expired Madrasas ({expiredMadrasas.length})
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'users'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Affected Users ({affectedUsers.reduce((sum, item) => sum + item.user_count, 0)})
            </button>
          </nav>
        </div>
      </div>

      {/* Expired Madrasas Tab */}
      {activeTab === 'expired' && (
        <div className="space-y-4">
          {expiredMadrasas.length === 0 ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <p className="text-green-600">No expired subscriptions found!</p>
            </div>
          ) : (
            expiredMadrasas.map((madrasa) => (
              <div key={madrasa.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{madrasa.name}</h3>
                    <p className="text-sm text-gray-600">{madrasa.email}</p>
                    <p className="text-sm text-gray-500">
                      Plan: {madrasa.subscription_plan} • Expired: {formatDate(madrasa.subscription_expires_at)}
                    </p>
                    <p className="text-sm text-red-600 font-medium">
                      {madrasa.days_expired} days expired
                    </p>
                  </div>
                  <span className="px-3 py-1 bg-red-100 text-red-800 text-sm font-medium rounded-full">
                    Expired
                  </span>
                </div>
                
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="number"
                      min="1"
                      placeholder="Days"
                      value={extensionDays[madrasa.id] || ''}
                      onChange={(e) => setExtensionDays(prev => ({
                        ...prev,
                        [madrasa.id]: parseInt(e.target.value) || 0
                      }))}
                      className="w-20 px-3 py-2 border border-gray-300 rounded-md text-sm"
                    />
                    <button
                      onClick={() => handleExtendSubscription(madrasa.id)}
                      className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700"
                    >
                      Extend
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Affected Users Tab */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {affectedUsers.length === 0 ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <p className="text-green-600">No users affected by expired subscriptions!</p>
            </div>
          ) : (
            affectedUsers.map((item) => (
              <div key={item.madrasa.id} className="bg-white border border-gray-200 rounded-lg p-6">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{item.madrasa.name}</h3>
                  <p className="text-sm text-gray-600">{item.madrasa.email}</p>
                  <p className="text-sm text-red-600 font-medium">
                    {item.madrasa.days_expired} days expired • {item.user_count} users affected
                  </p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Name
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Role
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {item.users.map((user) => (
                        <tr key={user.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {user.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {user.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                              {user.role}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default SubscriptionsPage;
