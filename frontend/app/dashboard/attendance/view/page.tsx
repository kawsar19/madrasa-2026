'use client';

import { useState, useEffect } from 'react';
import { classAPI, attendanceAPI } from '@/lib/api';
import { Class } from '@/lib/types';

interface Student {
  id: number;
  name: string;
  email: string;
  phone?: string;
}

interface AttendanceRecord {
  id: number;
  student_id: number;
  class_id: number;
  date: string;
  status: string;
  notes?: string;
}

interface StudentAttendanceSummary {
  student_id: number;
  student_name: string;
  total_present: number;
  total_absent: number;
  total_late: number;
  total_leave: number;
  attendance_percentage: number;
}

export default function ViewAttendancePage() {
  // Get Bangladesh current month and year (UTC+6)
  const getBangladeshDateTime = () => {
    const now = new Date();
    const bdOffset = 6 * 60; // Bangladesh is UTC+6
    const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
    return {
      month: bdTime.getUTCMonth() + 1,
      year: bdTime.getUTCFullYear()
    };
  };
  
  const bdDateTime = getBangladeshDateTime();
  
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number>(0);
  const [selectedMonth, setSelectedMonth] = useState(bdDateTime.month);
  const [selectedYear, setSelectedYear] = useState(bdDateTime.year);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [stats, setStats] = useState({
    total_students: 0,
    total_days: 0,
    present_count: 0,
    absent_count: 0,
    late_count: 0,
    leave_count: 0
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId > 0) {
      fetchAttendance();
    }
  }, [selectedClassId, selectedMonth, selectedYear]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await attendanceAPI.view(selectedClassId, selectedMonth, selectedYear);
      
      if (response.data.success) {
        setStudents(response.data.data.students || []);
        setAttendanceRecords(response.data.data.attendance || []);
        setStats(response.data.data.stats || stats);
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = () => {
    return new Date(selectedYear, selectedMonth, 0).getDate();
  };

  const getAttendanceForStudentOnDate = (studentId: number, day: number) => {
    // Format date as YYYY-MM-DD
    const year = selectedYear;
    const month = String(selectedMonth).padStart(2, '0');
    const dayStr = String(day).padStart(2, '0');
    const targetDateStr = `${year}-${month}-${dayStr}`;
    
    return attendanceRecords.find(record => {
      if (record.student_id !== studentId) return false;
      
      // Parse the date from database (UTC format)
      const recordDate = new Date(record.date);
      const recordDateStr = recordDate.toISOString().split('T')[0];
      
      return recordDateStr === targetDateStr;
    });
  };

  const getStatusDisplay = (status?: string) => {
    if (!status) return { symbol: '-', color: 'bg-gray-100 text-gray-400' };
    
    switch (status) {
      case 'present':
        return { symbol: 'P', color: 'bg-green-100 text-green-800 font-bold' };
      case 'absent':
        return { symbol: 'A', color: 'bg-red-100 text-red-800 font-bold' };
      case 'late':
        return { symbol: 'L', color: 'bg-yellow-100 text-yellow-800 font-bold' };
      case 'leave':
        return { symbol: 'Lv', color: 'bg-blue-100 text-blue-800 font-bold' };
      default:
        return { symbol: '-', color: 'bg-gray-100 text-gray-400' };
    }
  };

  const calculateStudentSummary = (): StudentAttendanceSummary[] => {
    return students.map(student => {
      const studentRecords = attendanceRecords.filter(r => r.student_id === student.id);
      
      const present = studentRecords.filter(r => r.status === 'present').length;
      const absent = studentRecords.filter(r => r.status === 'absent').length;
      const late = studentRecords.filter(r => r.status === 'late').length;
      const leave = studentRecords.filter(r => r.status === 'leave').length;
      
      const totalDays = studentRecords.length;
      const attendancePercentage = totalDays > 0 ? ((present + late) / totalDays) * 100 : 0;
      
      return {
        student_id: student.id,
        student_name: student.name,
        total_present: present,
        total_absent: absent,
        total_late: late,
        total_leave: leave,
        attendance_percentage: Math.round(attendancePercentage * 100) / 100
      };
    });
  };

  const monthNames = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];

  const daysInMonth = getDaysInMonth();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">উপস্থিতি দেখুন</h1>
        <p className="text-gray-600 mt-2">মাস অনুযায়ী উপস্থিতি রেকর্ড দেখুন</p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ক্লাস নির্বাচন করুন <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              <option value={0}>ক্লাস নির্বাচন করুন</option>
              {classes.map((cls) => (
                <option key={cls.id} value={cls.id}>
                  {cls.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              মাস <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {monthNames.map((month, index) => (
                <option key={index + 1} value={index + 1}>
                  {month}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              বছর <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            >
              {[...Array(5)].map((_, i) => {
                const year = new Date().getFullYear() - 2 + i;
                return (
                  <option key={year} value={year}>
                    {year}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </div>

      {/* Statistics */}
      {selectedClassId > 0 && !loading && students.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-lg shadow">
            <p className="text-sm text-gray-600">মোট শিক্ষার্থী</p>
            <p className="text-2xl font-bold text-gray-900">{stats.total_students}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg shadow">
            <p className="text-sm text-green-600">উপস্থিত</p>
            <p className="text-2xl font-bold text-green-900">{stats.present_count}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg shadow">
            <p className="text-sm text-red-600">অনুপস্থিত</p>
            <p className="text-2xl font-bold text-red-900">{stats.absent_count}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg shadow">
            <p className="text-sm text-yellow-600">দেরি</p>
            <p className="text-2xl font-bold text-yellow-900">{stats.late_count}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg shadow">
            <p className="text-sm text-blue-600">ছুটি</p>
            <p className="text-2xl font-bold text-blue-900">{stats.leave_count}</p>
          </div>
        </div>
      )}

      {/* Attendance Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : selectedClassId > 0 && students.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-4 bg-gray-50 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {monthNames[selectedMonth - 1]} {selectedYear} - উপস্থিতি রেকর্ড
                </h3>
                <div className="mt-2 flex gap-4 text-xs">
                  <span className="flex items-center gap-1"><span className="font-bold text-green-600">P</span> = উপস্থিত</span>
                  <span className="flex items-center gap-1"><span className="font-bold text-red-600">A</span> = অনুপস্থিত</span>
                  <span className="flex items-center gap-1"><span className="font-bold text-yellow-600">L</span> = দেরি</span>
                  <span className="flex items-center gap-1"><span className="font-bold text-blue-600">Lv</span> = ছুটি</span>
                </div>
              </div>
              <button
                onClick={() => setShowReportModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                উপস্থিতি রিপোর্ট
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="sticky left-0 bg-gray-50 px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider z-10">
                    শিক্ষার্থী
                  </th>
                  {[...Array(daysInMonth)].map((_, index) => (
                    <th
                      key={index + 1}
                      className="px-3 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[50px]"
                    >
                      {index + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="sticky left-0 bg-white px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 z-10 border-r border-gray-200">
                      <div className="max-w-[200px]">
                        <div className="font-medium">{student.name}</div>
                        <div className="text-xs text-gray-500">{student.email}</div>
                      </div>
                    </td>
                    {[...Array(daysInMonth)].map((_, index) => {
                      const day = index + 1;
                      const attendance = getAttendanceForStudentOnDate(student.id, day);
                      const display = getStatusDisplay(attendance?.status);
                      
                      return (
                        <td
                          key={day}
                          className="px-3 py-4 text-center"
                          title={attendance?.notes || ''}
                        >
                          <span className={`inline-flex items-center justify-center w-8 h-8 rounded ${display.color} text-xs`}>
                            {display.symbol}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : selectedClassId > 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">এই ক্লাসে কোন শিক্ষার্থী ভর্তি নেই</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">উপস্থিতি দেখার জন্য একটি ক্লাস নির্বাচন করুন</p>
        </div>
      )}

      {/* Attendance Report Modal */}
      {showReportModal && students.length > 0 && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    উপস্থিতি রিপোর্ট - {monthNames[selectedMonth - 1]} {selectedYear}
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    {classes.find(c => c.id === selectedClassId)?.name}
                  </p>
                </div>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Overall Stats */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm text-gray-600">মোট শিক্ষার্থী</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total_students}</p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <p className="text-sm text-green-700">উপস্থিত</p>
                  <p className="text-2xl font-bold text-green-800">{stats.present_count}</p>
                </div>
                <div className="bg-red-50 p-4 rounded-lg border border-red-200">
                  <p className="text-sm text-red-700">অনুপস্থিত</p>
                  <p className="text-2xl font-bold text-red-800">{stats.absent_count}</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <p className="text-sm text-yellow-700">দেরি</p>
                  <p className="text-2xl font-bold text-yellow-800">{stats.late_count}</p>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">ছুটি</p>
                  <p className="text-2xl font-bold text-blue-800">{stats.leave_count}</p>
                </div>
              </div>

              {/* Student-wise Summary */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">শিক্ষার্থী ভিত্তিক রিপোর্ট</h3>
                
                {(() => {
                  const summary = calculateStudentSummary();
                  const sorted = [...summary].sort((a, b) => b.attendance_percentage - a.attendance_percentage);
                  
                  return (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              র‍্যাংক
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              শিক্ষার্থী
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              উপস্থিত
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              অনুপস্থিত
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              দেরি
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              ছুটি
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              উপস্থিতির হার
                            </th>
                            <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                              মূল্যায়ন
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {sorted.map((student, index) => {
                            const percentageColor = 
                              student.attendance_percentage >= 90 ? 'text-green-600' :
                              student.attendance_percentage >= 75 ? 'text-yellow-600' :
                              student.attendance_percentage >= 60 ? 'text-orange-600' :
                              'text-red-600';
                            
                            const badge = 
                              student.attendance_percentage >= 90 ? { text: 'চমৎকার', color: 'bg-green-100 text-green-800' } :
                              student.attendance_percentage >= 75 ? { text: 'ভালো', color: 'bg-yellow-100 text-yellow-800' } :
                              student.attendance_percentage >= 60 ? { text: 'গ্রহণযোগ্য', color: 'bg-orange-100 text-orange-800' } :
                              { text: 'উন্নতি প্রয়োজন', color: 'bg-red-100 text-red-800' };

                            return (
                              <tr key={student.student_id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <div className="flex items-center justify-center">
                                    {index < 3 ? (
                                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 text-yellow-800 font-bold">
                                        {index + 1}
                                      </span>
                                    ) : (
                                      <span className="text-sm font-medium text-gray-700">{index + 1}</span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{student.student_name}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center justify-center w-12 h-8 rounded bg-green-100 text-green-800 font-bold text-sm">
                                    {student.total_present}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center justify-center w-12 h-8 rounded bg-red-100 text-red-800 font-bold text-sm">
                                    {student.total_absent}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center justify-center w-12 h-8 rounded bg-yellow-100 text-yellow-800 font-bold text-sm">
                                    {student.total_late}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className="inline-flex items-center justify-center w-12 h-8 rounded bg-blue-100 text-blue-800 font-bold text-sm">
                                    {student.total_leave}
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className={`text-lg font-bold ${percentageColor}`}>
                                    {student.attendance_percentage.toFixed(1)}%
                                  </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-center">
                                  <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${badge.color}`}>
                                    {badge.text}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>

              {/* Top Performers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Most Present */}
                <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
                  <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    সর্বোচ্চ উপস্থিতি
                  </h3>
                  {(() => {
                    const summary = calculateStudentSummary();
                    const topThree = [...summary]
                      .sort((a, b) => b.attendance_percentage - a.attendance_percentage)
                      .slice(0, 3);
                    
                    return (
                      <div className="space-y-3">
                        {topThree.map((student, idx) => (
                          <div key={student.student_id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-green-600 text-white font-bold text-sm">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-gray-900">{student.student_name}</span>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-green-600">
                                {student.attendance_percentage.toFixed(1)}%
                              </div>
                              <div className="text-xs text-gray-600">
                                {student.total_present} দিন উপস্থিত
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>

                {/* Most Absent */}
                <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200">
                  <h3 className="text-lg font-semibold text-red-900 mb-4 flex items-center gap-2">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    সতর্কতা প্রয়োজন
                  </h3>
                  {(() => {
                    const summary = calculateStudentSummary();
                    const bottomThree = [...summary]
                      .sort((a, b) => a.attendance_percentage - b.attendance_percentage)
                      .slice(0, 3);
                    
                    return (
                      <div className="space-y-3">
                        {bottomThree.map((student, idx) => (
                          <div key={student.student_id} className="flex items-center justify-between bg-white p-3 rounded-lg">
                            <div className="flex items-center gap-3">
                              <span className="flex items-center justify-center w-8 h-8 rounded-full bg-red-600 text-white font-bold text-sm">
                                {idx + 1}
                              </span>
                              <span className="font-medium text-gray-900">{student.student_name}</span>
                            </div>
                            <div className="text-right">
                              <div className="text-lg font-bold text-red-600">
                                {student.attendance_percentage.toFixed(1)}%
                              </div>
                              <div className="text-xs text-gray-600">
                                {student.total_absent} দিন অনুপস্থিত
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Attendance Analysis */}
              <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">মাসিক বিশ্লেষণ</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">গড় উপস্থিতির হার</p>
                    <p className="text-3xl font-bold text-indigo-600">
                      {(() => {
                        const summary = calculateStudentSummary();
                        const avgPercentage = summary.reduce((sum, s) => sum + s.attendance_percentage, 0) / (summary.length || 1);
                        return avgPercentage.toFixed(1);
                      })()}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">সর্বোচ্চ উপস্থিতি</p>
                    <p className="text-3xl font-bold text-green-600">
                      {(() => {
                        const summary = calculateStudentSummary();
                        const max = Math.max(...summary.map(s => s.attendance_percentage));
                        return max > 0 ? max.toFixed(1) : '0';
                      })()}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">সর্বনিম্ন উপস্থিতি</p>
                    <p className="text-3xl font-bold text-red-600">
                      {(() => {
                        const summary = calculateStudentSummary();
                        const min = Math.min(...summary.map(s => s.attendance_percentage));
                        return min < Infinity ? min.toFixed(1) : '0';
                      })()}%
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600 mb-1">মোট ক্লাস দিবস</p>
                    <p className="text-3xl font-bold text-gray-900">
                      {attendanceRecords.length > 0 
                        ? new Set(attendanceRecords.map(r => r.date)).size 
                        : 0}
                    </p>
                  </div>
                </div>
              </div>

              {/* Performance Distribution */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">পারফরম্যান্স বিতরণ</h3>
                {(() => {
                  const summary = calculateStudentSummary();
                  const excellent = summary.filter(s => s.attendance_percentage >= 90).length;
                  const good = summary.filter(s => s.attendance_percentage >= 75 && s.attendance_percentage < 90).length;
                  const average = summary.filter(s => s.attendance_percentage >= 60 && s.attendance_percentage < 75).length;
                  const poor = summary.filter(s => s.attendance_percentage < 60).length;
                  
                  return (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg border border-green-200 text-center">
                        <p className="text-sm text-green-700 mb-1">চমৎকার (≥90%)</p>
                        <p className="text-3xl font-bold text-green-800">{excellent}</p>
                        <p className="text-xs text-gray-600 mt-1">জন শিক্ষার্থী</p>
                      </div>
                      <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200 text-center">
                        <p className="text-sm text-yellow-700 mb-1">ভালো (75-89%)</p>
                        <p className="text-3xl font-bold text-yellow-800">{good}</p>
                        <p className="text-xs text-gray-600 mt-1">জন শিক্ষার্থী</p>
                      </div>
                      <div className="bg-orange-50 p-4 rounded-lg border border-orange-200 text-center">
                        <p className="text-sm text-orange-700 mb-1">গ্রহণযোগ্য (60-74%)</p>
                        <p className="text-3xl font-bold text-orange-800">{average}</p>
                        <p className="text-xs text-gray-600 mt-1">জন শিক্ষার্থী</p>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg border border-red-200 text-center">
                        <p className="text-sm text-red-700 mb-1">উন্নতি প্রয়োজন (&lt;60%)</p>
                        <p className="text-3xl font-bold text-red-800">{poor}</p>
                        <p className="text-xs text-gray-600 mt-1">জন শিক্ষার্থী</p>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Close Button */}
              <div className="flex justify-end pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowReportModal(false)}
                  className="px-6 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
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

