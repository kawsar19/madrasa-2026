'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { studentAPI, attendanceAPI } from '@/lib/api';
import { Student, StudentEnrollment } from '@/lib/types';
import {
  ArrowLeftIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  UserIcon,
  CalendarIcon,
  AcademicCapIcon,
  PencilIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

interface AttendanceRecord {
  id: number;
  date: string;
  status: string;
  notes?: string;
  class_name?: string;
}

export default function StudentDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const studentId = parseInt(params.id as string);

  const [student, setStudent] = useState<Student | null>(null);
  const [loading, setLoading] = useState(true);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  // Fetch student details
  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setLoading(true);
        const response = await studentAPI.getById(studentId);
        if (response.data.success) {
          setStudent(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching student:', error);
        alert('শিক্ষার্থীর তথ্য লোড করতে সমস্যা হয়েছে');
      } finally {
        setLoading(false);
      }
    };

    if (studentId) {
      fetchStudent();
    }
  }, [studentId]);

  // Fetch attendance records
  useEffect(() => {
    const fetchAttendance = async () => {
      if (!student?.enrollments || student.enrollments.length === 0) return;

      try {
        setAttendanceLoading(true);
        // For now, we'll fetch attendance for the first enrolled class
        const firstClassId = student.enrollments[0].class_id;
        const response = await attendanceAPI.view(firstClassId, selectedMonth, selectedYear);
        
        if (response.data.success && response.data.data) {
          // Filter attendance records for this student
          const studentAttendance = response.data.data.filter(
            (record: AttendanceRecord) => record.id === studentId
          );
          setAttendanceRecords(studentAttendance);
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
      } finally {
        setAttendanceLoading(false);
      }
    };

    if (student) {
      fetchAttendance();
    }
  }, [student, selectedMonth, selectedYear, studentId]);

  const calculateAttendanceStats = () => {
    const total = attendanceRecords.length;
    const present = attendanceRecords.filter(r => r.status === 'present').length;
    const absent = attendanceRecords.filter(r => r.status === 'absent').length;
    const late = attendanceRecords.filter(r => r.status === 'late').length;
    const percentage = total > 0 ? ((present + late * 0.5) / total * 100).toFixed(1) : '0';

    return { total, present, absent, late, percentage };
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
      case 'late':
        return (
          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
            <ClockIcon className="h-3 w-3 mr-1" />
            দেরিতে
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

  if (!student) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">শিক্ষার্থী পাওয়া যায়নি</p>
        <button
          onClick={() => router.push('/dashboard/students')}
          className="mt-4 text-indigo-600 hover:text-indigo-800"
        >
          শিক্ষার্থী তালিকায় ফিরে যান
        </button>
      </div>
    );
  }

  const attendanceStats = calculateAttendanceStats();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/dashboard/students')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">শিক্ষার্থীর বিবরণ</h1>
            <p className="text-gray-600 mt-1">সম্পূর্ণ তথ্য দেখুন এবং ব্যবস্থাপনা করুন</p>
          </div>
        </div>
        <button
          onClick={() => router.push(`/dashboard/students/${student.id}/edit`)}
          className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <PencilIcon className="h-5 w-5" />
          সম্পাদনা করুন
        </button>
      </div>

      {/* Student Info Card */}
      <div className="bg-white rounded-lg shadow-lg overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 px-6 py-8">
          <div className="flex items-center space-x-6">
            <div className="h-24 w-24 rounded-full bg-white flex items-center justify-center">
              <span className="text-4xl font-bold text-indigo-600">
                {student.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">{student.name}</h2>
              <p className="text-indigo-100 mt-1">{student.email}</p>
              <div className="mt-3">
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-semibold ${
                  student.is_active 
                    ? 'bg-green-500 text-white' 
                    : 'bg-red-500 text-white'
                }`}>
                  {student.is_active ? '✓ সক্রিয়' : '✗ নিষ্ক্রিয়'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">ব্যক্তিগত তথ্য</h3>
              
              {student.phone && (
                <div className="flex items-start space-x-3">
                  <PhoneIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">ফোন</p>
                    <p className="text-sm font-medium text-gray-900">{student.phone}</p>
                  </div>
                </div>
              )}

              {student.age && (
                <div className="flex items-start space-x-3">
                  <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">বয়স</p>
                    <p className="text-sm font-medium text-gray-900">{student.age} বছর</p>
                  </div>
                </div>
              )}

              {student.gender && (
                <div className="flex items-start space-x-3">
                  <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">লিঙ্গ</p>
                    <p className="text-sm font-medium text-gray-900">
                      {student.gender === 'male' ? 'ছেলে' : student.gender === 'female' ? 'মেয়ে' : 'অন্যান্য'}
                    </p>
                  </div>
                </div>
              )}

              {student.birth_certificate_number && (
                <div className="flex items-start space-x-3">
                  <CalendarIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">জন্ম নিবন্ধন নম্বর</p>
                    <p className="text-sm font-medium text-gray-900">{student.birth_certificate_number}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Family Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">পারিবারিক তথ্য</h3>
              
              {student.father_name && (
                <div className="flex items-start space-x-3">
                  <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">পিতার নাম</p>
                    <p className="text-sm font-medium text-gray-900">{student.father_name}</p>
                  </div>
                </div>
              )}

              {student.mother_name && (
                <div className="flex items-start space-x-3">
                  <UserIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">মাতার নাম</p>
                    <p className="text-sm font-medium text-gray-900">{student.mother_name}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Address Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">ঠিকানা</h3>
              
              {student.village && (
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">গ্রাম</p>
                    <p className="text-sm font-medium text-gray-900">{student.village}</p>
                  </div>
                </div>
              )}

              {student.union && (
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">ইউনিয়ন</p>
                    <p className="text-sm font-medium text-gray-900">{student.union}</p>
                  </div>
                </div>
              )}

              {student.upozilla && (
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">উপজেলা</p>
                    <p className="text-sm font-medium text-gray-900">{student.upozilla}</p>
                  </div>
                </div>
              )}

              {student.district && (
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                  <div>
                    <p className="text-sm text-gray-500">জেলা</p>
                    <p className="text-sm font-medium text-gray-900">{student.district}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Enrollment Information */}
      {student.enrollments && student.enrollments.length > 0 && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AcademicCapIcon className="h-6 w-6 mr-2 text-indigo-600" />
            ভর্তিকৃত ক্লাস
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {student.enrollments.map((enrollment: StudentEnrollment) => (
              <div key={enrollment.id} className="border border-gray-200 rounded-lg p-4 hover:border-indigo-500 transition-colors">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-gray-900">
                      {enrollment.class?.name || enrollment.class_name || 'Unknown Class'}
                    </h4>
                    <p className="text-sm text-gray-500 mt-1">
                      ভর্তির তারিখ: {new Date(enrollment.enrolled_at).toLocaleDateString('bn-BD')}
                    </p>
                    {enrollment.class?.description && (
                      <p className="text-sm text-gray-600 mt-2">{enrollment.class.description}</p>
                    )}
                  </div>
                  <span className={`inline-flex px-2 py-1 rounded-full text-xs font-semibold ${
                    enrollment.is_active 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {enrollment.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Attendance Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <CalendarIcon className="h-6 w-6 mr-2 text-indigo-600" />
            উপস্থিতির রেকর্ড
          </h3>
          <div className="flex gap-3">
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => (
                <option key={month} value={month}>
                  {new Date(2024, month - 1).toLocaleDateString('bn-BD', { month: 'long' })}
                </option>
              ))}
            </select>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500"
            >
              {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map((year) => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Attendance Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-blue-50 p-4 rounded-lg">
            <p className="text-sm text-blue-600 font-medium">মোট দিন</p>
            <p className="text-2xl font-bold text-blue-900">{attendanceStats.total}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg">
            <p className="text-sm text-green-600 font-medium">উপস্থিত</p>
            <p className="text-2xl font-bold text-green-900">{attendanceStats.present}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <p className="text-sm text-red-600 font-medium">অনুপস্থিত</p>
            <p className="text-2xl font-bold text-red-900">{attendanceStats.absent}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <p className="text-sm text-yellow-600 font-medium">দেরিতে</p>
            <p className="text-2xl font-bold text-yellow-900">{attendanceStats.late}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg">
            <p className="text-sm text-indigo-600 font-medium">উপস্থিতির হার</p>
            <p className="text-2xl font-bold text-indigo-900">{attendanceStats.percentage}%</p>
          </div>
        </div>

        {/* Attendance Records */}
        {attendanceLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : attendanceRecords.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    তারিখ
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    অবস্থা
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    মন্তব্য
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {attendanceRecords.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(record.date).toLocaleDateString('bn-BD', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getStatusBadge(record.status)}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {record.notes || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">
              এই মাসের জন্য কোন উপস্থিতির রেকর্ড নেই
            </p>
          </div>
        )}
      </div>

      {/* Madrasa Information */}
      {student.madrasa && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">মাদ্রাসা তথ্য</h3>
          <div className="space-y-2">
            <p className="text-sm text-gray-600">
              <span className="font-medium">নাম:</span> {student.madrasa.name}
            </p>
            <p className="text-sm text-gray-600">
              <span className="font-medium">ঠিকানা:</span> {student.madrasa.address}
            </p>
          </div>
        </div>
      )}

      {/* Timestamps */}
      <div className="bg-gray-50 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
          <div>
            <span className="font-medium">যুক্ত হয়েছে:</span>{' '}
            {new Date(student.created_at).toLocaleString('bn-BD')}
          </div>
          <div>
            <span className="font-medium">সর্বশেষ আপডেট:</span>{' '}
            {new Date(student.updated_at).toLocaleString('bn-BD')}
          </div>
        </div>
      </div>
    </div>
  );
}

