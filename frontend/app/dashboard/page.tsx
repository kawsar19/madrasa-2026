'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { hasPermission, getRoleDisplayName } from '@/lib/permissions';
import {
  AcademicCapIcon,
  BookOpenIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  BanknotesIcon,
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  CalendarIcon,
} from '@heroicons/react/24/outline';

interface DashboardStats {
  total_classes?: number;
  total_students?: number;
  total_teachers?: number;
  total_subjects?: number;
  total_donors?: number;
  total_donations?: number;
  active_students?: number;
  active_teachers?: number;
}

interface AttendanceSummary {
  present: number;
  absent: number;
  total: number;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats>({});
  const [loading, setLoading] = useState(true);
  
  // Get Bangladesh date (UTC+6)
  const getBangladeshDate = () => {
    const now = new Date();
    const bdOffset = 6 * 60; // Bangladesh is UTC+6
    const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
    return bdTime.toISOString().split('T')[0];
  };
  
  const [selectedDate, setSelectedDate] = useState(getBangladeshDate());
  const [studentAttendance, setStudentAttendance] = useState<AttendanceSummary>({ present: 0, absent: 0, total: 0 });
  const [teacherAttendance, setTeacherAttendance] = useState<AttendanceSummary>({ present: 0, absent: 0, total: 0 });
  const [madrasas, setMadrasas] = useState<any[]>([]);
  const [classAttendance, setClassAttendance] = useState<any[]>([]);
  const [selectedClass, setSelectedClass] = useState<any>(null);
  const [showAttendanceModal, setShowAttendanceModal] = useState(false);
  const [attendanceDetails, setAttendanceDetails] = useState<any[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const isSuperAdmin = user?.role === 'super_admin';
  const isPrincipalOrTeacher = user?.role === 'madrasa_principal' || user?.role === 'teacher';

  useEffect(() => {
    fetchDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, selectedDate]);

  useEffect(() => {
    if (showAttendanceModal && selectedClass) {
      fetchAttendanceDetails(selectedClass.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAttendanceModal, selectedClass]);

  const fetchAttendanceDetails = async (classId: number) => {
    try {
      setLoadingDetails(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/attendance/class/${classId}?date=${selectedDate}`,
        { headers }
      );
      const data = await response.json();

      if (data.success && data.data) {
        setAttendanceDetails(data.data);
      } else {
        setAttendanceDetails([]);
      }
    } catch (error) {
      console.error('Error fetching attendance details:', error);
      setAttendanceDetails([]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      if (isSuperAdmin) {
        // Fetch madrasa list and stats for super admin
        const [madrasasRes, statsRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/madrasas`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/madrasas/stats`, { headers })
        ]);

        const madrasasData = await madrasasRes.json();
        const statsData = await statsRes.json();

        if (madrasasData.success) setMadrasas(madrasasData.data || []);
        if (statsData.success) setStats(statsData.data || {});
      } else if (isPrincipalOrTeacher) {
        // Fetch stats and attendance for principal/teacher
        const [
          studentStatsRes,
          teacherStatsRes,
          classStatsRes,
          subjectStatsRes,
          donorStatsRes,
          teacherAttRes
        ] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/students/stats?madrasa_id=${user?.madrasa_id}`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/teachers/stats/${user?.madrasa_id}`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes/stats`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/subjects/stats`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/donors/stats?madrasa_id=${user?.madrasa_id}`, { headers }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/all?date=${selectedDate}`, { headers })
        ]);

        const studentStats = await studentStatsRes.json();
        const teacherStats = await teacherStatsRes.json();
        const classStats = await classStatsRes.json();
        const subjectStats = await subjectStatsRes.json();
        const donorStats = await donorStatsRes.json();
        const teacherAtt = await teacherAttRes.json();

        setStats({
          total_students: studentStats.data?.total_students || 0,
          active_students: studentStats.data?.active_students || 0,
          total_teachers: teacherStats.data?.total_teachers || 0,
          active_teachers: teacherStats.data?.active_teachers || 0,
          total_classes: classStats.data?.total_classes || 0,
          total_subjects: subjectStats.data?.total_subjects || 0,
          total_donors: donorStats.data?.total_donors || 0,
          total_donations: donorStats.data?.total_donations || 0,
        });

        // Calculate teacher attendance
        if (teacherAtt.success && teacherAtt.data) {
          const present = teacherAtt.data.filter((a: any) => a.status === 'present').length;
          const absent = teacherAtt.data.filter((a: any) => a.status === 'absent').length;
          setTeacherAttendance({ present, absent, total: teacherAtt.data.length });
        }

        // Fetch class attendance data
        const classesRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/classes`, { headers });
        const classesData = await classesRes.json();
        
        if (classesData.success && classesData.data) {
          const classesWithAttendance = await Promise.all(
            classesData.data.map(async (cls: any) => {
              try {
                const attRes = await fetch(
                  `${process.env.NEXT_PUBLIC_API_URL}/attendance/class/${cls.id}?date=${selectedDate}`,
                  { headers }
                );
                const attData = await attRes.json();
                console.log(`Class ${cls.name} (ID: ${cls.id}) attendance:`, attData);
                
                if (attData.success && attData.data && attData.data.length > 0) {
                  const present = attData.data.filter((a: any) => a.status === 'present').length;
                  const absent = attData.data.filter((a: any) => a.status === 'absent').length;
                  
                  return {
                    ...cls,
                    attendance_taken: true,
                    total_students: attData.data.length,
                    present,
                    absent
                  };
                } else {
                  // Get student count from enrollments
                  const enrollRes = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/classes/${cls.id}/students`,
                    { headers }
                  );
                  const enrollData = await enrollRes.json();
                  
                  return {
                    ...cls,
                    attendance_taken: false,
                    total_students: enrollData.success ? (enrollData.data?.length || 0) : 0,
                    present: 0,
                    absent: 0
                  };
                }
              } catch (err) {
                return {
                  ...cls,
                  attendance_taken: false,
                  total_students: 0,
                  present: 0,
                  absent: 0
                };
              }
            })
          );
          
          setClassAttendance(classesWithAttendance);
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">ড্যাশবোর্ড</h1>
          <p className="text-gray-600 mt-2">
            স্বাগতম, {user?.name} ({getRoleDisplayName(user?.role || '')})
          </p>
        </div>
        {isPrincipalOrTeacher && (
          <div>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2"
            />
          </div>
        )}
      </div>

      {/* SUPER ADMIN DASHBOARD */}
      {isSuperAdmin && (
        <div className="space-y-6">
          {/* System Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-3 bg-blue-100 rounded-lg">
                  <BuildingOfficeIcon className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">মোট মাদরাসা</p>
                  <p className="text-2xl font-bold text-gray-900">{madrasas.length}</p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-3 bg-green-100 rounded-lg">
                  <CheckCircleIcon className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">সক্রিয় মাদরাসা</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {madrasas.filter(m => m.is_active).length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-3 bg-purple-100 rounded-lg">
                  <ChartBarIcon className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Premium মাদরাসা</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {madrasas.filter(m => m.subscription_plan === 'premium').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <div className="flex items-center">
                <div className="p-3 bg-orange-100 rounded-lg">
                  <ClockIcon className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">সাবস্ক্রিপশন শেষ</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {madrasas.filter(m => {
                      if (!m.subscription_expires_at) return false;
                      return new Date(m.subscription_expires_at) < new Date();
                    }).length}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Madrasa List */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">মাদরাসা তালিকা</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">নাম</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ঠিকানা</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Plan</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SMS Balance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">অবস্থা</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {madrasas.map((madrasa) => (
                    <tr key={madrasa.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {madrasa.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {madrasa.address}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          madrasa.subscription_plan === 'premium' 
                            ? 'bg-purple-100 text-purple-800'
                            : madrasa.subscription_plan === 'enterprise'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {madrasa.subscription_plan}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {madrasa.sms_balance || 0}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          madrasa.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {madrasa.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* PRINCIPAL & TEACHER DASHBOARD */}
      {isPrincipalOrTeacher && (
        <div className="space-y-6">
          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow border border-blue-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600">শিক্ষার্থী</p>
                  <p className="text-3xl font-bold text-blue-900 mt-2">{stats.total_students || 0}</p>
                  <p className="text-sm text-blue-700 mt-1">{stats.active_students || 0} সক্রিয়</p>
                </div>
                <AcademicCapIcon className="h-12 w-12 text-blue-600 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg shadow border border-purple-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600">শিক্ষক</p>
                  <p className="text-3xl font-bold text-purple-900 mt-2">{stats.total_teachers || 0}</p>
                  <p className="text-sm text-purple-700 mt-1">{stats.active_teachers || 0} সক্রিয়</p>
                </div>
                <UserGroupIcon className="h-12 w-12 text-purple-600 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">ক্লাস</p>
                  <p className="text-3xl font-bold text-green-900 mt-2">{stats.total_classes || 0}</p>
                  <p className="text-sm text-green-700 mt-1">সক্রিয়</p>
                </div>
                <BookOpenIcon className="h-12 w-12 text-green-600 opacity-50" />
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg shadow border border-orange-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600">দাতা</p>
                  <p className="text-3xl font-bold text-orange-900 mt-2">{stats.total_donors || 0}</p>
                  <p className="text-sm text-orange-700 mt-1">৳{(stats.total_donations || 0).toLocaleString()}</p>
                </div>
                <BanknotesIcon className="h-12 w-12 text-orange-600 opacity-50" />
              </div>
            </div>
          </div>

          {/* Attendance Summaries */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Teacher Attendance Summary */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-t-lg">
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <ClockIcon className="h-6 w-6 mr-2" />
                  শিক্ষক উপস্থিতি সারাংশ
                </h3>
                <p className="text-indigo-100 text-sm mt-1">
                  {new Date(selectedDate).toLocaleDateString('bn-BD', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <div className="p-6">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">{teacherAttendance.total}</div>
                    <div className="text-sm text-gray-600 mt-1">মোট</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-green-600">{teacherAttendance.present}</div>
                    <div className="text-sm text-gray-600 mt-1">উপস্থিত</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-red-600">{teacherAttendance.absent}</div>
                    <div className="text-sm text-gray-600 mt-1">অনুপস্থিত</div>
                  </div>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">উপস্থিতির হার</span>
                    <span className="text-lg font-bold text-indigo-600">
                      {teacherAttendance.total > 0 
                        ? ((teacherAttendance.present / teacherAttendance.total) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                  <div className="mt-2 bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-indigo-600 h-full rounded-full transition-all"
                      style={{ 
                        width: teacherAttendance.total > 0 
                          ? `${(teacherAttendance.present / teacherAttendance.total) * 100}%` 
                          : '0%' 
                      }}
                    />
                  </div>
                </div>
                <div className="mt-4">
                  <Link 
                    href="/dashboard/teacher-attendance"
                    className="block w-full text-center bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    বিস্তারিত দেখুন
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 bg-gradient-to-r from-green-500 to-teal-600 rounded-t-lg">
                <h3 className="text-lg font-semibold text-white">দ্রুত লিঙ্ক</h3>
              </div>
              <div className="p-6 space-y-3">
                <Link
                  href="/dashboard/students"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">শিক্ষার্থী ব্যবস্থাপনা</span>
                  <span className="text-indigo-600 font-bold">{stats.total_students || 0}</span>
                </Link>
                <Link
                  href="/dashboard/teachers"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">শিক্ষক ব্যবস্থাপনা</span>
                  <span className="text-purple-600 font-bold">{stats.total_teachers || 0}</span>
                </Link>
                <Link
                  href="/dashboard/classes"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">ক্লাস ব্যবস্থাপনা</span>
                  <span className="text-green-600 font-bold">{stats.total_classes || 0}</span>
                </Link>
                <Link
                  href="/dashboard/subjects"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">বিষয় ব্যবস্থাপনা</span>
                  <span className="text-blue-600 font-bold">{stats.total_subjects || 0}</span>
                </Link>
                <Link
                  href="/dashboard/donors"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">দাতা ব্যবস্থাপনা</span>
                  <span className="text-orange-600 font-bold">{stats.total_donors || 0}</span>
                </Link>
                <Link
                  href="/dashboard/income-expense"
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <span className="font-medium text-gray-900">আয়-ব্যয়</span>
                  <ChartBarIcon className="h-5 w-5 text-indigo-600" />
                </Link>
              </div>
            </div>
          </div>

          {/* Student Attendance by Class */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-t-lg flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-white flex items-center">
                  <AcademicCapIcon className="h-6 w-6 mr-2" />
                  ক্লাস অনুযায়ী শিক্ষার্থী উপস্থিতি
                </h3>
                <p className="text-blue-100 text-sm mt-1">
                  {new Date(selectedDate).toLocaleDateString('bn-BD', { 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
            </div>
            <div className="p-6">
              {classAttendance.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <CalendarIcon className="h-12 w-12 mx-auto mb-3 text-gray-400" />
                  <p>এই তারিখে কোনো ক্লাসের উপস্থিতি নেওয়া হয়নি</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classAttendance.map((cls: any) => (
                    <div
                      key={cls.id}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                      onClick={() => {
                        setSelectedClass(cls);
                        setShowAttendanceModal(true);
                      }}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-semibold text-gray-900">{cls.name}</h4>
                        {cls.attendance_taken ? (
                          <CheckCircleIcon className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircleIcon className="h-5 w-5 text-red-500" />
                        )}
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">মোট শিক্ষার্থী:</span>
                          <span className="font-semibold text-gray-900">{cls.total_students}</span>
                        </div>
                        {cls.attendance_taken && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">উপস্থিত:</span>
                              <span className="font-semibold text-green-600">{cls.present}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">অনুপস্থিত:</span>
                              <span className="font-semibold text-red-600">{cls.absent}</span>
                            </div>
                            <div className="mt-3 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-500 h-full rounded-full transition-all"
                                style={{ 
                                  width: `${cls.total_students > 0 ? (cls.present / cls.total_students) * 100 : 0}%` 
                                }}
                              />
                            </div>
                          </>
                        )}
                        {!cls.attendance_taken && (
                          <div className="text-sm text-red-600 bg-red-50 p-2 rounded mt-2">
                            উপস্থিতি নেওয়া হয়নি
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Attendance Details Modal */}
      {showAttendanceModal && selectedClass && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-blue-500 to-cyan-600 px-6 py-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold text-white">{selectedClass.name}</h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {new Date(selectedDate).toLocaleDateString('bn-BD', { 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                <button
                  onClick={() => {
                    setShowAttendanceModal(false);
                    setSelectedClass(null);
                    setAttendanceDetails([]);
                  }}
                  className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-2 transition-colors"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              {loadingDetails ? (
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
                </div>
              ) : attendanceDetails.length === 0 ? (
                <div className="text-center py-12">
                  <CalendarIcon className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 text-lg">এই ক্লাসের উপস্থিতি নেওয়া হয়নি</p>
                  <Link
                    href="/dashboard/attendance/take"
                    className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    উপস্থিতি নিন
                  </Link>
                </div>
              ) : (
                <>
                  {/* Summary Cards */}
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-gray-900">{attendanceDetails.length}</div>
                      <div className="text-sm text-gray-600 mt-1">মোট</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-green-600">
                        {attendanceDetails.filter(a => a.status === 'present').length}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">উপস্থিত</div>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg text-center">
                      <div className="text-3xl font-bold text-red-600">
                        {attendanceDetails.filter(a => a.status === 'absent').length}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">অনুপস্থিত</div>
                    </div>
                  </div>

                  {/* Student List */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            শিক্ষার্থীর নাম
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            ইমেইল
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                            উপস্থিতি
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                            সময়
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {attendanceDetails.map((attendance: any, index: number) => (
                          <tr key={index} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="font-medium text-gray-900">
                                {attendance.student?.name || 'N/A'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {attendance.student?.email || 'N/A'}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              {attendance.status === 'present' ? (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                                  <CheckCircleIcon className="h-4 w-4 mr-1" />
                                  উপস্থিত
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
                                  <XCircleIcon className="h-4 w-4 mr-1" />
                                  অনুপস্থিত
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(attendance.created_at).toLocaleTimeString('bn-BD', {
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
