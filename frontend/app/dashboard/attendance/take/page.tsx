'use client';

import { useState, useEffect } from 'react';
import { classAPI, attendanceAPI } from '@/lib/api';
import { Class } from '@/lib/types';
import { CheckCircleIcon, XCircleIcon, ClockIcon, DocumentIcon } from '@heroicons/react/24/outline';

interface Student {
  id: number;
  name: string;
  email: string;
  phone?: string;
  father_name?: string;
  attendance?: {
    id: number;
    status: string;
    notes?: string;
  } | null;
}

export default function TakeAttendancePage() {
  // Get Bangladesh date (UTC+6)
  const getBangladeshDate = () => {
    const now = new Date();
    const bdOffset = 6 * 60; // Bangladesh is UTC+6
    const bdTime = new Date(now.getTime() + bdOffset * 60 * 1000);
    return bdTime.toISOString().split('T')[0];
  };

  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<number>(0);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedDate, setSelectedDate] = useState(getBangladeshDate());
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [attendanceData, setAttendanceData] = useState<Record<number, { status: string; notes: string }>>({});

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      fetchStudentsForClass();
    }
  }, [selectedClassId, selectedDate]);

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data || []);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchStudentsForClass = async () => {
    try {
      setLoading(true);
      
      // Fetch class with enrolled students
      const classResponse = await classAPI.getStudents(selectedClassId);
      
      if (classResponse.data.success) {
        const classData = classResponse.data.data;
        const enrollments = classData.enrollments || [];
        
        // Extract students from enrollments
        const studentsData = enrollments.map((enrollment: any) => ({
          id: enrollment.student.id,
          name: enrollment.student.name,
          email: enrollment.student.email,
          phone: enrollment.student.phone,
          father_name: enrollment.student.father_name
        }));
        
        setStudents(studentsData);
        
        // Initialize attendance data with 'present' as default
        const prefilledData: Record<number, { status: string; notes: string }> = {};
        studentsData.forEach((student: Student) => {
          prefilledData[student.id] = {
            status: 'present',
            notes: ''
          };
        });
        setAttendanceData(prefilledData);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      alert('শিক্ষার্থী তালিকা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: number, status: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        status
      }
    }));
  };

  const handleNotesChange = (studentId: number, notes: string) => {
    setAttendanceData(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        notes
      }
    }));
  };

  const handleQuickMarkAll = (status: string) => {
    const newData: Record<number, { status: string; notes: string }> = {};
    students.forEach(student => {
      newData[student.id] = {
        status,
        notes: attendanceData[student.id]?.notes || ''
      };
    });
    setAttendanceData(newData);
  };

  const handleSubmit = async () => {
    if (!selectedClassId) {
      alert('অনুগ্রহ করে একটি ক্লাস নির্বাচন করুন');
      return;
    }

    if (students.length === 0) {
      alert('এই ক্লাসে কোন শিক্ষার্থী নেই');
      return;
    }

    setSubmitting(true);
    try {
      const attendanceArray = students.map(student => ({
        student_id: student.id,
        status: attendanceData[student.id]?.status || 'present',
        notes: attendanceData[student.id]?.notes && attendanceData[student.id].notes.trim() 
          ? attendanceData[student.id].notes.trim() 
          : ''
      }));

      const requestData = {
        class_id: selectedClassId,
        date: selectedDate,
        attendance: attendanceArray
      };

      console.log('Submitting attendance:', requestData);

      const response = await attendanceAPI.take(requestData);

      console.log('Attendance response:', response.data);

      if (response.data.success) {
        let message = `উপস্থিতি সফলভাবে সংরক্ষণ করা হয়েছে!\n\nমোট শিক্ষার্থী: ${response.data.data.total_students}`;
        
        // Show errors if any
        if (response.data.errors && response.data.errors.length > 0) {
          message += '\n\nসমস্যা:\n' + response.data.errors.join('\n');
        }
        
        alert(message);
        fetchStudentsForClass(); // Refresh data
      } else {
        // Handle case when no records were saved
        let errorMessage = response.data.message || 'উপস্থিতি সংরক্ষণ করতে সমস্যা হয়েছে';
        
        if (response.data.errors && response.data.errors.length > 0) {
          errorMessage += '\n\nসমস্যা:\n' + response.data.errors.join('\n');
        }
        
        alert(errorMessage);
      }
    } catch (error: unknown) {
      console.error('Error submitting attendance:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string; errors?: any[] } } }).response?.data?.message || 'উপস্থিতি সংরক্ষণ করতে সমস্যা হয়েছে'
        : 'উপস্থিতি সংরক্ষণ করতে সমস্যা হয়েছে';
      
      // Show validation errors if any
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { errors?: any[] } } };
        if (axiosError.response?.data?.errors) {
          console.error('Validation errors:', axiosError.response.data.errors);
        }
      }
      
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'absent':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'late':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'leave':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present':
        return <CheckCircleIcon className="h-5 w-5" />;
      case 'absent':
        return <XCircleIcon className="h-5 w-5" />;
      case 'late':
        return <ClockIcon className="h-5 w-5" />;
      case 'leave':
        return <DocumentIcon className="h-5 w-5" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">উপস্থিতি নিন</h1>
        <p className="text-gray-600 mt-2">শিক্ষার্থীদের দৈনিক উপস্থিতি চিহ্নিত করুন</p>
      </div>

      {/* Selection Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              তারিখ <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={getBangladeshDate()}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>
        </div>

        {selectedClassId > 0 && (
          <div className="mt-4 flex gap-2">
            <button
              onClick={() => handleQuickMarkAll('present')}
              className="px-3 py-1 text-sm bg-green-100 text-green-800 rounded-lg hover:bg-green-200"
            >
              সবাই উপস্থিত
            </button>
            <button
              onClick={() => handleQuickMarkAll('absent')}
              className="px-3 py-1 text-sm bg-red-100 text-red-800 rounded-lg hover:bg-red-200"
            >
              সবাই অনুপস্থিত
            </button>
          </div>
        )}
      </div>

      {/* Students Attendance */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
        </div>
      ) : students.length > 0 ? (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    শিক্ষার্থী
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    উপস্থিতি
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    নোট
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {students.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                          <span className="text-sm font-medium text-indigo-600">
                            {student.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{student.name}</div>
                          {student.father_name && (
                            <div className="text-xs text-gray-500">পিতা: {student.father_name}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusChange(student.id, 'present')}
                          className={`flex items-center gap-1 px-3 py-2 rounded-lg border-2 transition-all ${
                            attendanceData[student.id]?.status === 'present'
                              ? 'bg-green-100 text-green-800 border-green-500 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-green-400'
                          }`}
                        >
                          <CheckCircleIcon className="h-5 w-5" />
                          <span className="text-sm font-medium">উপস্থিত</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.id, 'absent')}
                          className={`flex items-center gap-1 px-3 py-2 rounded-lg border-2 transition-all ${
                            attendanceData[student.id]?.status === 'absent'
                              ? 'bg-red-100 text-red-800 border-red-500 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-red-400'
                          }`}
                        >
                          <XCircleIcon className="h-5 w-5" />
                          <span className="text-sm font-medium">অনুপস্থিত</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.id, 'late')}
                          className={`flex items-center gap-1 px-3 py-2 rounded-lg border-2 transition-all ${
                            attendanceData[student.id]?.status === 'late'
                              ? 'bg-yellow-100 text-yellow-800 border-yellow-500 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-yellow-400'
                          }`}
                        >
                          <ClockIcon className="h-5 w-5" />
                          <span className="text-sm font-medium">দেরি</span>
                        </button>
                        <button
                          onClick={() => handleStatusChange(student.id, 'leave')}
                          className={`flex items-center gap-1 px-3 py-2 rounded-lg border-2 transition-all ${
                            attendanceData[student.id]?.status === 'leave'
                              ? 'bg-blue-100 text-blue-800 border-blue-500 shadow-sm'
                              : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400'
                          }`}
                        >
                          <DocumentIcon className="h-5 w-5" />
                          <span className="text-sm font-medium">ছুটি</span>
                        </button>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <input
                        type="text"
                        placeholder="নোট লিখুন (ঐচ্ছিক)"
                        value={attendanceData[student.id]?.notes || ''}
                        onChange={(e) => handleNotesChange(student.id, e.target.value)}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary */}
          <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span>উপস্থিত: {Object.values(attendanceData).filter(a => a.status === 'present').length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span>অনুপস্থিত: {Object.values(attendanceData).filter(a => a.status === 'absent').length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <span>দেরি: {Object.values(attendanceData).filter(a => a.status === 'late').length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span>ছুটি: {Object.values(attendanceData).filter(a => a.status === 'leave').length}</span>
                </div>
              </div>
              
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    সংরক্ষণ হচ্ছে...
                  </>
                ) : (
                  'উপস্থিতি সংরক্ষণ করুন'
                )}
              </button>
            </div>
          </div>
        </div>
      ) : selectedClassId > 0 ? (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">এই ক্লাসে কোন শিক্ষার্থী ভর্তি নেই</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow p-12 text-center">
          <p className="text-gray-500">উপস্থিতি নেওয়ার জন্য একটি ক্লাস নির্বাচন করুন</p>
        </div>
      )}
    </div>
  );
}

