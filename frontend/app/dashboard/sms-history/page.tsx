'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { smsAPI } from '@/lib/api';
import { hasPermission } from '@/lib/permissions';
import { useRouter } from 'next/navigation';
import {
  ChatBubbleLeftRightIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

interface SMSHistory {
  id: number;
  recipient_type: string;
  recipient_id: number | null;
  recipient_name: string | null;
  mobile: string;
  message: string;
  template_id: number | null;
  status: number;
  status_message: string;
  madrasa_id: number;
  sent_by: number;
  sent_at: string;
  created_at: string;
}

interface SMSStats {
  total_sent: number;
  delivered: number;
  failed: number;
  success_rate: string;
  by_type: Array<{ recipient_type: string; _count: number }>;
}

export default function SMSHistoryPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [history, setHistory] = useState<SMSHistory[]>([]);
  const [stats, setStats] = useState<SMSStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [selectedMessage, setSelectedMessage] = useState<SMSHistory | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    if (!hasPermission(user, 'view_sms_history')) {
      router.push('/dashboard');
      return;
    }
    fetchData();
  }, [user, router, currentPage, filterType, filterStatus]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: currentPage,
        limit: 20,
      };
      
      if (filterType) params.recipient_type = filterType;
      if (filterStatus) params.status = parseInt(filterStatus);

      const [historyResponse, statsResponse] = await Promise.all([
        smsAPI.getHistory(params),
        smsAPI.getStats(),
      ]);

      if (historyResponse.data.success) {
        setHistory(historyResponse.data.data || []);
        if (historyResponse.data.pagination) {
          setTotalPages(historyResponse.data.pagination.totalPages);
        }
      }

      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
      }
    } catch (error) {
      console.error('Error fetching SMS history:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: number) => {
    const statusMap: { [key: number]: { label: string; color: string; icon: any } } = {
      0: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircleIcon },
      1: { label: 'Rejected', color: 'bg-red-100 text-red-800', icon: XCircleIcon },
      2: { label: 'Expired', color: 'bg-yellow-100 text-yellow-800', icon: ClockIcon },
      3: { label: 'Insufficient', color: 'bg-orange-100 text-orange-800', icon: XCircleIcon },
      4: { label: 'Pending', color: 'bg-blue-100 text-blue-800', icon: ClockIcon },
      '-1': { label: 'Error', color: 'bg-gray-100 text-gray-800', icon: XCircleIcon },
    };

    const statusInfo = statusMap[status] || statusMap[-1];
    const Icon = statusInfo.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.color}`}>
        <Icon className="w-4 h-4 mr-1" />
        {statusInfo.label}
      </span>
    );
  };

  const getRecipientTypeBadge = (type: string) => {
    const typeMap: { [key: string]: { label: string; color: string } } = {
      donor: { label: 'দাতা', color: 'bg-purple-100 text-purple-800' },
      student: { label: 'শিক্ষার্থী', color: 'bg-blue-100 text-blue-800' },
      teacher: { label: 'শিক্ষক', color: 'bg-green-100 text-green-800' },
      custom: { label: 'কাস্টম', color: 'bg-gray-100 text-gray-800' },
    };

    const typeInfo = typeMap[type] || { label: type, color: 'bg-gray-100 text-gray-800' };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeInfo.color}`}>
        {typeInfo.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('bn-BD', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">SMS History</h1>
          <p className="mt-2 text-sm text-gray-600">সব SMS এর রেকর্ড এবং স্ট্যাটাস ট্র্যাক করুন</p>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">মোট SMS</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total_sent}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <ChatBubbleLeftRightIcon className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">সফল</p>
                <p className="text-3xl font-bold text-green-600">{stats.delivered}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <CheckCircleIcon className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">ব্যর্থ</p>
                <p className="text-3xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-full">
                <XCircleIcon className="h-8 w-8 text-red-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Success Rate</p>
                <p className="text-3xl font-bold text-indigo-600">{stats.success_rate}%</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-full">
                <ChatBubbleLeftRightIcon className="h-8 w-8 text-indigo-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <FunnelIcon className="h-5 w-5 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">ফিল্টার:</span>
          </div>

          <select
            value={filterType}
            onChange={(e) => {
              setFilterType(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">সব ধরনের</option>
            <option value="donor">দাতা</option>
            <option value="student">শিক্ষার্থী</option>
            <option value="teacher">শিক্ষক</option>
            <option value="custom">কাস্টম</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
          >
            <option value="">সব স্ট্যাটাস</option>
            <option value="0">Delivered</option>
            <option value="1">Rejected</option>
            <option value="2">Expired</option>
            <option value="3">Insufficient</option>
            <option value="4">Pending</option>
            <option value="-1">Error</option>
          </select>

          {(filterType || filterStatus) && (
            <button
              onClick={() => {
                setFilterType('');
                setFilterStatus('');
                setCurrentPage(1);
              }}
              className="text-sm text-indigo-600 hover:text-indigo-800"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  তারিখ ও সময়
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  প্রাপক
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ধরন
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  মোবাইল
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  বার্তা
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  স্ট্যাটাস
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {history.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                    <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                    <p className="text-lg font-medium">কোন SMS রেকর্ড নেই</p>
                    <p className="text-sm">এখনো কোন SMS পাঠানো হয়নি</p>
                  </td>
                </tr>
              ) : (
                history.map((sms) => (
                  <tr key={sms.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatDate(sms.sent_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {sms.recipient_name || 'N/A'}
                      </div>
                      <div className="text-sm text-gray-500">
                        ID: {sms.recipient_id || '-'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getRecipientTypeBadge(sms.recipient_type)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {sms.mobile}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div className="max-w-xs truncate">
                        {sms.message}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(sms.status)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <button
                        onClick={() => {
                          setSelectedMessage(sms);
                          setShowDetailsModal(true);
                        }}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        বিস্তারিত
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                পূর্ববর্তী
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
              >
                পরবর্তী
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  পেজ <span className="font-medium">{currentPage}</span> of{' '}
                  <span className="font-medium">{totalPages}</span>
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    পূর্ববর্তী
                  </button>
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                  >
                    পরবর্তী
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">SMS বিস্তারিত</h2>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">তারিখ ও সময়</p>
                    <p className="mt-1 text-sm text-gray-900">{formatDate(selectedMessage.sent_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">স্ট্যাটাস</p>
                    <p className="mt-1">{getStatusBadge(selectedMessage.status)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">প্রাপকের নাম</p>
                    <p className="mt-1 text-sm text-gray-900">{selectedMessage.recipient_name || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">প্রাপকের ধরন</p>
                    <p className="mt-1">{getRecipientTypeBadge(selectedMessage.recipient_type)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">মোবাইল নম্বর</p>
                    <p className="mt-1 text-sm text-gray-900">{selectedMessage.mobile}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Recipient ID</p>
                    <p className="mt-1 text-sm text-gray-900">{selectedMessage.recipient_id || '-'}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500 mb-2">বার্তা</p>
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">{selectedMessage.message}</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-500">স্ট্যাটাস বার্তা</p>
                  <p className="mt-1 text-sm text-gray-900">{selectedMessage.status_message || 'N/A'}</p>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

