'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { teacherLeavesAPI } from '@/lib/api';
import { 
  CalendarIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  ClockIcon as PendingIcon,
  NoSymbolIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

interface Leave {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  total_days: number;
  reason: string;
  status: string;
  reviewed_by?: number;
  reviewed_at?: string;
  review_notes?: string;
  created_at: string;
  teacher: {
    id: number;
    name: string;
    email: string;
  };
  reviewer?: {
    id: number;
    name: string;
    email: string;
  };
}

export default function TeacherLeaveHistoryPage() {
  const router = useRouter();
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [stats, setStats] = useState<{
    pending: number;
    approved: number;
    rejected: number;
    cancelled: number;
    total_approved_days: number;
  } | null>(null);

  useEffect(() => {
    fetchLeaves();
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatus]);

  const fetchLeaves = async () => {
    try {
      setLoading(true);
      const response = await teacherLeavesAPI.getAll(filterStatus ? { status: filterStatus } : {});
      setLeaves(response.data.data.leaves);
    } catch (error) {
      console.error('Error fetching leaves:', error);
      alert('ছুটির তথ্য লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await teacherLeavesAPI.getStats();
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleCancel = async (id: number) => {
    if (!confirm('আপনি কি এই ছুটি বাতিল করতে চান?')) return;

    try {
      await teacherLeavesAPI.cancel(id);
      alert('✅ ছুটি বাতিল করা হয়েছে');
      fetchLeaves();
      fetchStats();
    } catch (error) {
      console.error('Error cancelling leave:', error);
      const err = error as { response?: { data?: { error?: string } } };
      alert(err.response?.data?.error || 'ছুটি বাতিল করতে সমস্যা হয়েছে');
    }
  };

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { icon: PendingIcon, text: 'অপেক্ষমাণ', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
      approved: { icon: CheckCircleIcon, text: 'অনুমোদিত', color: 'bg-green-100 text-green-800 border-green-300' },
      rejected: { icon: XCircleIcon, text: 'প্রত্যাখ্যাত', color: 'bg-red-100 text-red-800 border-red-300' },
      cancelled: { icon: NoSymbolIcon, text: 'বাতিল', color: 'bg-gray-100 text-gray-800 border-gray-300' },
    };
    const badge = badges[status as keyof typeof badges] || badges.pending;
    const Icon = badge.icon;
    
    return (
      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border-2 ${badge.color}`}>
        <Icon className="w-4 h-4" />
        {badge.text}
      </span>
    );
  };

  const getLeaveTypeBadge = (type: string) => {
    const types: Record<string, { text: string; color: string }> = {
      casual: { text: 'নৈমিত্তিক', color: 'bg-blue-100 text-blue-700' },
      sick: { text: 'অসুস্থতা', color: 'bg-red-100 text-red-700' },
      annual: { text: 'বার্ষিক', color: 'bg-green-100 text-green-700' },
      emergency: { text: 'জরুরি', color: 'bg-orange-100 text-orange-700' },
      unpaid: { text: 'বেতন ছাড়া', color: 'bg-gray-100 text-gray-700' },
    };
    const badge = types[type] || types.casual;
    return (
      <span className={`px-2 py-1 rounded text-xs font-semibold ${badge.color}`}>
        {badge.text}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('bn-BD', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ছুটির ইতিহাস</h1>
          <p className="text-gray-600 mt-1">আপনার সব ছুটির আবেদন দেখুন</p>
        </div>
        <button
          onClick={() => router.push('/dashboard/teacher-leaves/request')}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold px-6 py-3 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg"
        >
          <PlusIcon className="w-5 h-5" />
          নতুন আবেদন
        </button>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <div className="bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-xl p-4 text-white shadow-lg">
            <PendingIcon className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-2xl font-bold">{stats.pending}</p>
            <p className="text-sm opacity-90">অপেক্ষমাণ</p>
          </div>
          <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-xl p-4 text-white shadow-lg">
            <CheckCircleIcon className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-2xl font-bold">{stats.approved}</p>
            <p className="text-sm opacity-90">অনুমোদিত</p>
          </div>
          <div className="bg-gradient-to-br from-red-400 to-red-600 rounded-xl p-4 text-white shadow-lg">
            <XCircleIcon className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-2xl font-bold">{stats.rejected}</p>
            <p className="text-sm opacity-90">প্রত্যাখ্যাত</p>
          </div>
          <div className="bg-gradient-to-br from-gray-400 to-gray-600 rounded-xl p-4 text-white shadow-lg">
            <NoSymbolIcon className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-2xl font-bold">{stats.cancelled}</p>
            <p className="text-sm opacity-90">বাতিল</p>
          </div>
          <div className="bg-gradient-to-br from-blue-400 to-indigo-600 rounded-xl p-4 text-white shadow-lg">
            <ClockIcon className="w-8 h-8 mb-2 opacity-80" />
            <p className="text-2xl font-bold">{stats.total_approved_days}</p>
            <p className="text-sm opacity-90">মোট অনুমোদিত দিন</p>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="bg-white rounded-lg shadow-md p-2 mb-6 flex flex-wrap gap-2">
        {['', 'pending', 'approved', 'rejected', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {status === '' ? 'সব' : 
             status === 'pending' ? 'অপেক্ষমাণ' :
             status === 'approved' ? 'অনুমোদিত' :
             status === 'rejected' ? 'প্রত্যাখ্যাত' : 'বাতিল'}
          </button>
        ))}
      </div>

      {/* Leaves List */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : leaves.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <CalendarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600">কোন ছুটির আবেদন পাওয়া যায়নি</p>
        </div>
      ) : (
        <div className="space-y-4">
          {leaves.map((leave) => (
            <div
              key={leave.id}
              className="bg-white rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden"
            >
              <div className="p-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    {getLeaveTypeBadge(leave.leave_type)}
                    {getStatusBadge(leave.status)}
                  </div>
                  <div className="text-sm text-gray-500">
                    আবেদন: {formatDate(leave.created_at)}
                  </div>
                </div>

                {/* Date Range */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div className="flex items-center gap-2 text-gray-700">
                    <CalendarIcon className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">শুরু</p>
                      <p className="font-semibold">{formatDate(leave.start_date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <CalendarIcon className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">শেষ</p>
                      <p className="font-semibold">{formatDate(leave.end_date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-gray-700">
                    <ClockIcon className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs text-gray-500">মোট দিন</p>
                      <p className="font-bold text-lg text-blue-600">{leave.total_days} দিন</p>
                    </div>
                  </div>
                </div>

                {/* Reason */}
                <div className="mb-4 p-4 bg-gray-50 rounded-lg">
                  <p className="text-sm font-semibold text-gray-700 mb-1">কারণ:</p>
                  <p className="text-gray-800">{leave.reason}</p>
                </div>

                {/* Review Notes */}
                {leave.review_notes && (
                  <div className={`p-4 rounded-lg mb-4 ${
                    leave.status === 'approved' ? 'bg-green-50 border-l-4 border-green-500' :
                    leave.status === 'rejected' ? 'bg-red-50 border-l-4 border-red-500' :
                    'bg-gray-50'
                  }`}>
                    <p className="text-sm font-semibold text-gray-700 mb-1">
                      {leave.reviewer?.name} এর মন্তব্য:
                    </p>
                    <p className="text-gray-800">{leave.review_notes}</p>
                    {leave.reviewed_at && (
                      <p className="text-xs text-gray-500 mt-2">
                        {formatDate(leave.reviewed_at)}
                      </p>
                    )}
                  </div>
                )}

                {/* Actions */}
                {leave.status === 'pending' && (
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleCancel(leave.id)}
                      className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors font-medium"
                    >
                      বাতিল করুন
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

