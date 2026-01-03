'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  ClockIcon,
  ArrowRightOnRectangleIcon,
  ArrowLeftOnRectangleIcon,
  UserGroupIcon,
  PencilIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

interface Teacher {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

interface TeacherAttendance {
  id: number;
  teacher_id: number;
  date: string;
  check_in_time?: string;
  check_out_time?: string;
  status: string;
  notes?: string;
  teacher?: Teacher;
}

interface MyStatus {
  id?: number;
  check_in_time?: string;
  check_out_time?: string;
  status?: string;
}

export default function TeacherAttendancePage() {
  const { user } = useAuth();
  
  // Get Bangladesh date (UTC+6)
  const getBangladeshDate = () => {
    const now = new Date();
    const bdOffset = 6 * 60; // Bangladesh is UTC+6
    const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
    return bdTime.toISOString().split('T')[0];
  };
  
  const [loading, setLoading] = useState(true);
  const [myStatus, setMyStatus] = useState<MyStatus | null>(null);
  const [allAttendances, setAllAttendances] = useState<TeacherAttendance[]>([]);
  const [allTeachers, setAllTeachers] = useState<Teacher[]>([]);
  const [selectedDate, setSelectedDate] = useState(getBangladeshDate());
  const [showEditModal, setShowEditModal] = useState(false);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<TeacherAttendance | null>(null);
  const [editFormData, setEditFormData] = useState({
    check_in_time: '',
    check_out_time: '',
    status: 'present',
    notes: ''
  });
  const [markFormData, setMarkFormData] = useState({
    teacher_id: '',
    date: new Date().toISOString().split('T')[0],
    check_in_time: '',
    check_out_time: '',
    status: 'present',
    notes: ''
  });

  const isPrincipal = user?.role === 'madrasa_principal' || user?.role === 'super_admin';

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };

      const promises = [
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/my-status`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/all?date=${selectedDate}`, { headers })
      ];

      // If principal, also fetch all teachers
      if (isPrincipal) {
        promises.push(
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/teachers`, { headers })
        );
      }

      const results = await Promise.all(promises);
      const statusData = await results[0].json();
      const allData = await results[1].json();

      if (statusData.success) {
        setMyStatus(statusData.data);
      }

      if (allData.success) {
        setAllAttendances(allData.data);
      }

      if (isPrincipal && results[2]) {
        const teachersData = await results[2].json();
        if (teachersData.success) {
          setAllTeachers(teachersData.data);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/check-in`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Check-in সফল হয়েছে!');
        fetchData();
      } else {
        alert(data.message || 'Check-in করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Check-in করতে সমস্যা হয়েছে');
    }
  };

  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/check-out`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Check-out সফল হয়েছে!');
        fetchData();
      } else {
        alert(data.message || 'Check-out করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error checking out:', error);
      alert('Check-out করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (attendance: TeacherAttendance) => {
    setEditingAttendance(attendance);
    setEditFormData({
      check_in_time: attendance.check_in_time ? new Date(attendance.check_in_time).toISOString().slice(0, 16) : '',
      check_out_time: attendance.check_out_time ? new Date(attendance.check_out_time).toISOString().slice(0, 16) : '',
      status: attendance.status,
      notes: attendance.notes || ''
    });
    setShowEditModal(true);
  };

  const handleUpdateAttendance = async () => {
    if (!editingAttendance) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/${editingAttendance.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editFormData)
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Attendance আপডেট হয়েছে!');
        setShowEditModal(false);
        fetchData();
      } else {
        alert(data.message || 'আপডেট করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error updating attendance:', error);
      alert('আপডেট করতে সমস্যা হয়েছে');
    }
  };

  const handleMarkAttendance = async () => {
    if (!markFormData.teacher_id || !markFormData.date) {
      alert('Teacher এবং তারিখ নির্বাচন করুন');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/teacher-attendance/mark`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(markFormData)
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ Attendance সফলভাবে সংরক্ষিত হয়েছে!');
        setShowMarkModal(false);
        setMarkFormData({
          teacher_id: '',
          date: new Date().toISOString().split('T')[0],
          check_in_time: '',
          check_out_time: '',
          status: 'present',
          notes: ''
        });
        fetchData();
      } else {
        alert(data.message || 'Attendance সংরক্ষণ করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error marking attendance:', error);
      alert('Attendance সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const formatTime = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleTimeString('bn-BD', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
            <CheckCircleIcon className="h-3 w-3 mr-1" />
            উপস্থিত
          </span>
        );
      case 'absent':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
            <XCircleIcon className="h-3 w-3 mr-1" />
            অনুপস্থিত
          </span>
        );
      case 'half_day':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            অর্ধদিবস
          </span>
        );
      case 'leave':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
            ছুটি
          </span>
        );
      default:
        return <span className="text-gray-500">-</span>;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">শিক্ষক উপস্থিতি</h1>
          <p className="text-gray-600 mt-2">আপনার উপস্থিতি চিহ্নিত করুন এবং অন্যদের দেখুন</p>
        </div>
      </div>

      {/* My Check-in/Check-out Card */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">আজকের উপস্থিতি</h2>
            <p className="text-indigo-100 mt-1">{new Date().toLocaleDateString('bn-BD', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</p>
          </div>
          <ClockIcon className="h-16 w-16 text-white opacity-50" />
        </div>

        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Check-in Status */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-100">Check-in সময়</p>
                <p className="text-2xl font-bold mt-1">
                  {myStatus?.check_in_time ? formatTime(myStatus.check_in_time) : 'এখনো করেননি'}
                </p>
              </div>
              <ArrowRightOnRectangleIcon className="h-8 w-8 text-green-300" />
            </div>
            {!myStatus?.check_in_time && (
              <button
                onClick={handleCheckIn}
                className="mt-4 w-full bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5 mr-2" />
                Check-in করুন
              </button>
            )}
          </div>

          {/* Check-out Status */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-100">Check-out সময়</p>
                <p className="text-2xl font-bold mt-1">
                  {myStatus?.check_out_time ? formatTime(myStatus.check_out_time) : 'এখনো করেননি'}
                </p>
              </div>
              <ArrowLeftOnRectangleIcon className="h-8 w-8 text-red-300" />
            </div>
            {myStatus?.check_in_time && !myStatus?.check_out_time && (
              <button
                onClick={handleCheckOut}
                className="mt-4 w-full bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center justify-center"
              >
                <ArrowLeftOnRectangleIcon className="h-5 w-5 mr-2" />
                Check-out করুন
              </button>
            )}
          </div>
        </div>

        {myStatus && (
          <div className="mt-4 text-center">
            <p className="text-indigo-100 text-sm">
              {myStatus.check_in_time && myStatus.check_out_time
                ? `✅ আজকের কাজ সম্পন্ন হয়েছে`
                : myStatus.check_in_time
                ? `⏳ আপনি ${formatTime(myStatus.check_in_time)} এ check-in করেছেন`
                : ''}
            </p>
          </div>
        )}
      </div>

      {/* All Teachers Attendance */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <UserGroupIcon className="h-6 w-6 mr-2 text-indigo-600" />
              সকল শিক্ষকের উপস্থিতি
            </h3>
            <div className="flex items-center space-x-4">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2"
              />
              {isPrincipal && (
                <button
                  onClick={() => setShowMarkModal(true)}
                  className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
                >
                  <ClockIcon className="h-5 w-5" />
                  <span>উপস্থিতি দিন</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  শিক্ষক
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check-in
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check-out
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  মোট সময়
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  অবস্থা
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  মন্তব্য
                </th>
                {isPrincipal && (
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    কর্ম
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {allAttendances.length === 0 ? (
                <tr>
                  <td colSpan={isPrincipal ? 7 : 6} className="px-6 py-12 text-center text-gray-500">
                    এই তারিখে কোন উপস্থিতি রেকর্ড নেই
                  </td>
                </tr>
              ) : (
                allAttendances.map((attendance) => {
                  const checkIn = attendance.check_in_time ? new Date(attendance.check_in_time) : null;
                  const checkOut = attendance.check_out_time ? new Date(attendance.check_out_time) : null;
                  
                  let totalHours = '-';
                  if (checkIn && checkOut) {
                    const diff = checkOut.getTime() - checkIn.getTime();
                    const hours = Math.floor(diff / (1000 * 60 * 60));
                    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                    totalHours = `${hours}ঘ ${minutes}মি`;
                  }

                  return (
                    <tr key={attendance.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-indigo-600">
                              {attendance.teacher?.name?.charAt(0).toUpperCase() || 'T'}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {attendance.teacher?.name || 'Unknown Teacher'}
                            </div>
                            <div className="text-sm text-gray-500">
                              {attendance.teacher?.email}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">
                          {formatTime(attendance.check_in_time)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-medium">
                          {formatTime(attendance.check_out_time)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-semibold">
                          {totalHours}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(attendance.status)}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {attendance.notes || '-'}
                      </td>
                      {isPrincipal && (
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <button
                            onClick={() => handleEdit(attendance)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="সম্পাদনা"
                          >
                            <PencilIcon className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal (Principal Only) */}
      {showEditModal && isPrincipal && editingAttendance && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                উপস্থিতি সম্পাদনা - {editingAttendance.teacher?.name}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check-in সময়</label>
                  <input
                    type="datetime-local"
                    value={editFormData.check_in_time}
                    onChange={(e) => setEditFormData({ ...editFormData, check_in_time: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check-out সময়</label>
                  <input
                    type="datetime-local"
                    value={editFormData.check_out_time}
                    onChange={(e) => setEditFormData({ ...editFormData, check_out_time: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">অবস্থা</label>
                  <select
                    value={editFormData.status}
                    onChange={(e) => setEditFormData({ ...editFormData, status: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="present">উপস্থিত</option>
                    <option value="absent">অনুপস্থিত</option>
                    <option value="half_day">অর্ধদিবস</option>
                    <option value="leave">ছুটি</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">মন্তব্য</label>
                  <textarea
                    value={editFormData.notes}
                    onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleUpdateAttendance}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
                >
                  আপডেট করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mark Attendance Modal (Principal Only) */}
      {showMarkModal && isPrincipal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                শিক্ষকের উপস্থিতি দিন
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    শিক্ষক নির্বাচন করুন <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={markFormData.teacher_id}
                    onChange={(e) => setMarkFormData({ ...markFormData, teacher_id: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="">শিক্ষক নির্বাচন করুন</option>
                    {allTeachers.map((teacher) => (
                      <option key={teacher.id} value={teacher.id}>
                        {teacher.name} ({teacher.email})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    তারিখ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={markFormData.date}
                    onChange={(e) => setMarkFormData({ ...markFormData, date: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check-in সময়</label>
                  <input
                    type="datetime-local"
                    value={markFormData.check_in_time}
                    onChange={(e) => setMarkFormData({ ...markFormData, check_in_time: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Check-out সময়</label>
                  <input
                    type="datetime-local"
                    value={markFormData.check_out_time}
                    onChange={(e) => setMarkFormData({ ...markFormData, check_out_time: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">অবস্থা</label>
                  <select
                    value={markFormData.status}
                    onChange={(e) => setMarkFormData({ ...markFormData, status: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="present">উপস্থিত</option>
                    <option value="absent">অনুপস্থিত</option>
                    <option value="half_day">অর্ধদিবস</option>
                    <option value="leave">ছুটি</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">মন্তব্য</label>
                  <input
                    type="text"
                    value={markFormData.notes}
                    onChange={(e) => setMarkFormData({ ...markFormData, notes: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="অতিরিক্ত মন্তব্য"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4 mt-4">
                <button
                  onClick={() => setShowMarkModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleMarkAttendance}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700"
                >
                  সংরক্ষণ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

