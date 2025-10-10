'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { madrasaAPI, classAPI, subjectAPI, teacherAPI, studentAPI, donorAPI } from '@/lib/api';
import { DashboardStats } from '@/lib/types';
import { hasPermission, getRoleDisplayName } from '@/lib/permissions';
import SubscriptionStatus from '@/components/SubscriptionStatus';
import {
  AcademicCapIcon,
  BookOpenIcon,
  UserGroupIcon,
  CheckCircleIcon,
  ArrowPathIcon,
} from '@heroicons/react/24/outline';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user?.madrasa_id) {
      fetchStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.madrasa_id]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError(null);
      
      if (!user?.madrasa_id) {
        setError('মাদরাসা ID পাওয়া যায়নি');
        setLoading(false);
        return;
      }

      const [
        dashboardRes, 
        classStatsRes, 
        subjectStatsRes, 
        teacherStatsRes,
        studentStatsRes,
        donorStatsRes
      ] = await Promise.all([
        madrasaAPI.getDashboard(user.madrasa_id).catch(() => ({ data: { success: false, data: {} } })),
        classAPI.getStats().catch(() => ({ data: { success: false, data: {} } })),
        subjectAPI.getStats().catch(() => ({ data: { success: false, data: {} } })),
        teacherAPI.getStats(user.madrasa_id).catch(() => ({ data: { success: false, data: {} } })),
        studentAPI.getStats(user.madrasa_id).catch(() => ({ data: { success: false, data: {} } })),
        donorAPI.getStats(user.madrasa_id).catch(() => ({ data: { success: false, data: {} } })),
      ]);

      // Combine all stats with fallback values
      const combinedStats: DashboardStats = {
        // From dashboard
        total_users: dashboardRes.data.data?.total_users || 0,
        
        // From class stats
        total_classes: classStatsRes.data.data?.total_classes || 0,
        active_classes: classStatsRes.data.data?.active_classes || 0,
        
        // From subject stats
        total_subjects: subjectStatsRes.data.data?.total_subjects || 0,
        active_subjects: subjectStatsRes.data.data?.active_subjects || 0,
        
        // From teacher stats
        total_teachers: teacherStatsRes.data.data?.total_teachers || 0,
        active_teachers: teacherStatsRes.data.data?.active_teachers || 0,
        
        // From student stats
        total_students: studentStatsRes.data.data?.total_students || 0,
        active_students: studentStatsRes.data.data?.active_students || 0,
        
        // From donor stats
        total_donors: donorStatsRes.data.data?.total_donors || 0,
        total_donations: donorStatsRes.data.data?.total_donations || 0,
      };

      setStats(combinedStats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setError('ড্যাশবোর্ড ডেটা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      name: 'মোট ক্লাস',
      value: stats?.total_classes || 0,
      active: stats?.active_classes || 0,
      icon: AcademicCapIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'মোট বিষয়',
      value: stats?.total_subjects || 0,
      active: stats?.active_subjects || 0,
      icon: BookOpenIcon,
      color: 'bg-green-500',
    },
    {
      name: 'মোট শিক্ষক',
      value: stats?.total_teachers || 0,
      active: stats?.active_teachers || 0,
      icon: UserGroupIcon,
      color: 'bg-purple-500',
    },
    {
      name: 'মোট শিক্ষার্থী',
      value: stats?.total_students || 0,
      active: stats?.active_students || 0,
      icon: CheckCircleIcon,
      color: 'bg-orange-500',
    },
    {
      name: 'মোট দাতা',
      value: stats?.total_donors || 0,
      icon: UserGroupIcon,
      color: 'bg-pink-500',
      showDonations: true,
      donations: stats?.total_donations || 0,
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">ড্যাশবোর্ড</h1>
          <p className="mt-1 sm:mt-2 text-sm sm:text-base text-gray-600">
            স্বাগতম, {user?.name} <span className="hidden sm:inline">({getRoleDisplayName(user?.role || '')})</span>
          </p>
          <p className="mt-1 text-xs sm:hidden text-gray-500">
            {getRoleDisplayName(user?.role || '')}
          </p>
        </div>
        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 px-3 sm:px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <ArrowPathIcon className={`h-4 w-4 sm:h-5 sm:w-5 ${loading ? 'animate-spin' : ''}`} />
          রিফ্রেশ করুন
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          <p className="font-medium">ত্রুটি: {error}</p>
          <button
            onClick={fetchStats}
            className="mt-2 text-sm underline hover:no-underline"
          >
            পুনরায় চেষ্টা করুন
          </button>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {statCards.map((stat) => (
          <div
            key={stat.name}
            className="bg-white overflow-hidden shadow-lg rounded-lg hover:shadow-xl transition-shadow"
          >
            <div className="p-4 sm:p-6">
              <div className="flex items-center">
                <div className={`flex-shrink-0 ${stat.color} rounded-md p-2 sm:p-3`}>
                  <stat.icon className="h-5 w-5 sm:h-6 sm:w-6 text-white" aria-hidden="true" />
                </div>
                <div className="ml-3 sm:ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-xs sm:text-sm font-medium text-gray-500 truncate">
                      {stat.name}
                    </dt>
                    <dd className="flex items-baseline flex-wrap gap-1">
                      <div className="text-xl sm:text-2xl font-semibold text-gray-900">
                        {stat.value}
                      </div>
                      {stat.active !== undefined && (
                        <div className="ml-1 sm:ml-2 text-xs sm:text-sm text-green-600">
                          ({stat.active} সক্রিয়)
                        </div>
                      )}
                    </dd>
                    {'showDonations' in stat && stat.showDonations && (
                      <dd className="mt-1 sm:mt-2">
                        <div className="text-xs sm:text-sm text-green-600 font-semibold">
                          মোট দান: {new Intl.NumberFormat('bn-BD', {
                            style: 'currency',
                            currency: 'BDT',
                            minimumFractionDigits: 0,
                          }).format('donations' in stat ? (stat.donations || 0) : 0)}
                        </div>
                      </dd>
                    )}
                  </dl>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Subscription Status */}
      {user?.madrasa_id && (
        <div className="mt-8">
          <SubscriptionStatus />
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-6 sm:mt-8">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-3 sm:mb-4">দ্রুত অ্যাকশন</h2>
        <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Super Admin Actions */}
          {hasPermission(user, 'manage_madrasas') && (
            <Link
              href="/dashboard/madrasas"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">মাদরাসা ব্যবস্থাপনা</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                নতুন মাদরাসা যোগ করুন এবং পরিচালনা করুন
              </p>
            </Link>
          )}
          
          {/* Class Management */}
          {hasPermission(user, 'manage_classes') && (
            <Link
              href="/dashboard/classes"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">নতুন ক্লাস তৈরি করুন</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                আপনার মাদরাসায় নতুন ক্লাস যোগ করুন
              </p>
            </Link>
          )}
          
          {/* Subject Management */}
          {hasPermission(user, 'manage_subjects') && (
            <Link
              href="/dashboard/subjects"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">নতুন বিষয় যোগ করুন</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                ক্লাসে নতুন বিষয় যোগ করুন
              </p>
            </Link>
          )}
          
          {/* User Management */}
          {hasPermission(user, 'manage_users') && (
            <Link
              href="/dashboard/users"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">ব্যবহারকারী যোগ করুন</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                নতুন শিক্ষক/শিক্ষার্থী তৈরি করুন
              </p>
            </Link>
          )}
          
          {/* Teacher Management */}
          {hasPermission(user, 'view_teachers') && (
            <Link
              href="/dashboard/teachers"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                {hasPermission(user, 'manage_teachers') ? 'শিক্ষক ব্যবস্থাপনা' : 'শিক্ষক তালিকা'}
              </h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                {hasPermission(user, 'manage_teachers') 
                  ? 'শিক্ষক যোগ করুন এবং পরিচালনা করুন' 
                  : 'মাদরাসার শিক্ষকদের তালিকা দেখুন'
                }
              </p>
            </Link>
          )}

          {/* Student Management */}
          {hasPermission(user, 'manage_students') && (
            <Link
              href="/dashboard/students"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">শিক্ষার্থী ব্যবস্থাপনা</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                শিক্ষার্থী যোগ করুন এবং পরিচালনা করুন
              </p>
            </Link>
          )}

          {/* Donor Management */}
          {hasPermission(user, 'manage_donors') && (
            <Link
              href="/dashboard/donors"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">দাতা ব্যবস্থাপনা</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                দাতা যোগ করুন এবং দান সংগ্রহ করুন
              </p>
            </Link>
          )}

          {/* SMS Templates */}
          {hasPermission(user, 'manage_sms_templates') && (
            <Link
              href="/dashboard/sms-templates"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">SMS টেমপ্লেট</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                SMS টেমপ্লেট তৈরি এবং পরিচালনা করুন
              </p>
            </Link>
          )}
          
          {/* Reports */}
          {hasPermission(user, 'view_reports') && (
            <Link
              href="/dashboard/reports"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">রিপোর্ট দেখুন</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                বিভিন্ন রিপোর্ট এবং বিশ্লেষণ দেখুন
              </p>
            </Link>
          )}
          
          {/* Settings */}
          {hasPermission(user, 'view_settings') && (
            <Link
              href="/dashboard/settings"
              className="block p-4 sm:p-6 bg-white border border-gray-200 rounded-lg shadow hover:bg-gray-50 transition-colors"
            >
              <h3 className="text-base sm:text-lg font-semibold text-gray-900">সেটিংস</h3>
              <p className="mt-1 sm:mt-2 text-xs sm:text-sm text-gray-600">
                সিস্টেম সেটিংস পরিচালনা করুন
              </p>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

