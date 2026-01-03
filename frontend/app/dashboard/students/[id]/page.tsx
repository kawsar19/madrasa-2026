'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { studentAPI, attendanceAPI, studentRemarksAPI } from '@/lib/api';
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
  ChatBubbleLeftRightIcon,
  PlusIcon,
  TrashIcon,
  XMarkIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';

interface AttendanceRecord {
  id: number;
  date: string;
  status: string;
  notes?: string;
  class_name?: string;
}

interface StudentRemark {
  id: number;
  student_id: number;
  teacher_id: number;
  remark_type: string;
  title: string;
  content: string;
  is_positive: boolean;
  is_private: boolean;
  created_at: string;
  updated_at: string;
  teacher: {
    id: number;
    name: string;
    email: string;
  };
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
  
  // Remarks state
  const [remarks, setRemarks] = useState<StudentRemark[]>([]);
  const [remarksLoading, setRemarksLoading] = useState(false);
  const [isRemarkModalOpen, setIsRemarkModalOpen] = useState(false);
  const [editingRemark, setEditingRemark] = useState<StudentRemark | null>(null);
  const [remarkForm, setRemarkForm] = useState({
    title: '',
    content: '',
    remark_type: 'general',
    is_positive: true,
    is_private: false,
  });

  // Profile picture upload state
  const [showProfileUploadModal, setShowProfileUploadModal] = useState(false);
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [uploadingProfile, setUploadingProfile] = useState(false);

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
      if (!student?.enrollments || student.enrollments.length === 0) {
        setAttendanceRecords([]);
        return;
      }

      try {
        setAttendanceLoading(true);
        // For now, we'll fetch attendance for the first enrolled class
        const firstEnrollment = student.enrollments[0];
        const firstClassId = firstEnrollment?.class_id || firstEnrollment?.class?.id;
        
        if (!firstClassId) {
          console.log('No valid class ID found for student');
          setAttendanceRecords([]);
          return;
        }

        const response = await attendanceAPI.view(firstClassId, selectedMonth, selectedYear);
        
        if (response.data.success && response.data.data) {
          // Filter attendance records for this student
          const studentAttendance = response.data.data.filter(
            (record: AttendanceRecord) => record.id === studentId
          );
          setAttendanceRecords(studentAttendance);
        } else {
          setAttendanceRecords([]);
        }
      } catch (error) {
        console.error('Error fetching attendance:', error);
        setAttendanceRecords([]);
      } finally {
        setAttendanceLoading(false);
      }
    };

    if (student) {
      fetchAttendance();
    }
  }, [student, selectedMonth, selectedYear, studentId]);

  // Fetch remarks
  useEffect(() => {
    const fetchRemarks = async () => {
      if (!studentId) return;

      try {
        setRemarksLoading(true);
        const response = await studentRemarksAPI.getByStudent(studentId);
        if (response.data.success) {
          setRemarks(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching remarks:', error);
      } finally {
        setRemarksLoading(false);
      }
    };

    fetchRemarks();
  }, [studentId]);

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

  // Remark handling functions
  const handleAddRemark = () => {
    setEditingRemark(null);
    setRemarkForm({
      title: '',
      content: '',
      remark_type: 'general',
      is_positive: true,
      is_private: false,
    });
    setIsRemarkModalOpen(true);
  };

  const handleEditRemark = (remark: StudentRemark) => {
    setEditingRemark(remark);
    setRemarkForm({
      title: remark.title,
      content: remark.content,
      remark_type: remark.remark_type,
      is_positive: remark.is_positive,
      is_private: remark.is_private,
    });
    setIsRemarkModalOpen(true);
  };

  const handleSubmitRemark = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!remarkForm.title.trim() || !remarkForm.content.trim()) {
      alert('শিরোনাম এবং বিষয়বস্তু প্রয়োজন');
      return;
    }

    try {
      if (editingRemark) {
        await studentRemarksAPI.update(editingRemark.id, remarkForm);
        alert('মন্তব্য সফলভাবে আপডেট করা হয়েছে');
      } else {
        await studentRemarksAPI.create({
          ...remarkForm,
          student_id: studentId,
        });
        alert('মন্তব্য সফলভাবে যোগ করা হয়েছে');
      }

      setIsRemarkModalOpen(false);
      // Refresh remarks
      const response = await studentRemarksAPI.getByStudent(studentId);
      if (response.data.success) {
        setRemarks(response.data.data);
      }
    } catch (error) {
      console.error('Error saving remark:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'মন্তব্য সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleDeleteRemark = async (id: number) => {
    if (!confirm('আপনি কি এই মন্তব্য মুছে ফেলতে চান?')) return;

    try {
      await studentRemarksAPI.delete(id);
      alert('মন্তব্য সফলভাবে মুছে ফেলা হয়েছে');
      // Refresh remarks
      const response = await studentRemarksAPI.getByStudent(studentId);
      if (response.data.success) {
        setRemarks(response.data.data);
      }
    } catch (error) {
      console.error('Error deleting remark:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'মন্তব্য মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  const getRemarkTypeLabel = (type: string) => {
    const types: { [key: string]: string } = {
      general: 'সাধারণ',
      behavior: 'আচরণ',
      academic: 'শিক্ষাগত',
      discipline: 'শৃঙ্খলা',
      achievement: 'সাফল্য',
    };
    return types[type] || type;
  };

  // Handle profile picture upload
  const handleProfileUpload = async () => {
    if (!profilePictureFile || !student) return;

    try {
      setUploadingProfile(true);
      await studentAPI.uploadProfilePicture(student.id, profilePictureFile);
      alert('✅ Profile picture সফলভাবে আপডেট হয়েছে!');
      setShowProfileUploadModal(false);
      setProfilePictureFile(null);
      // Refresh student data
      const response = await studentAPI.getById(studentId);
      if (response.data.success) {
        setStudent(response.data.data);
      }
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Profile picture আপলোড করতে সমস্যা হয়েছে');
    } finally {
      setUploadingProfile(false);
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
            <div className="relative group">
              {student.profile_picture ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_BACK_URL}/uploads/profiles/${student.profile_picture}`}
                  alt={student.name}
                  className="h-24 w-24 rounded-full object-cover border-4 border-white shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const fallback = parent.querySelector('.fallback-avatar-detail') as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div className={`h-24 w-24 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-lg ${student.profile_picture ? 'fallback-avatar-detail hidden' : ''}`}>
                <span className="text-4xl font-bold text-indigo-600">
                  {student.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <button
                onClick={() => setShowProfileUploadModal(true)}
                className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                title="Profile picture আপডেট করুন"
              >
                <PhotoIcon className="h-6 w-6 text-white" />
              </button>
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

      {/* Teacher Remarks Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <ChatBubbleLeftRightIcon className="h-6 w-6 mr-2 text-indigo-600" />
            শিক্ষকদের মন্তব্য
          </h3>
          <button
            onClick={handleAddRemark}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            নতুন মন্তব্য
          </button>
        </div>

        {remarksLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : remarks.length > 0 ? (
          <div className="space-y-4">
            {remarks.map((remark) => (
              <div
                key={remark.id}
                className={`border rounded-lg p-4 ${
                  remark.is_positive 
                    ? 'border-green-200 bg-green-50' 
                    : 'border-red-200 bg-red-50'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-gray-900">{remark.title}</h4>
                      <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                        remark.is_positive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {remark.is_positive ? 'ইতিবাচক' : 'নেতিবাচক'}
                      </span>
                      <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {getRemarkTypeLabel(remark.remark_type)}
                      </span>
                      {remark.is_private && (
                        <span className="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          ব্যক্তিগত
                        </span>
                      )}
                    </div>
                    <p className="text-gray-700 mb-3">{remark.content}</p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div>
                        <span className="font-medium">লেখক:</span> {remark.teacher.name}
                      </div>
                      <div>
                        {new Date(remark.created_at).toLocaleDateString('bn-BD', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {user?.id === remark.teacher_id && (
                      <>
                        <button
                          onClick={() => handleEditRemark(remark)}
                          className="text-indigo-600 hover:text-indigo-900"
                          title="সম্পাদনা"
                        >
                          <PencilIcon className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRemark(remark.id)}
                          className="text-red-600 hover:text-red-900"
                          title="মুছে ফেলুন"
                        >
                          <TrashIcon className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">
              এখনো কোন মন্তব্য নেই
            </p>
            <p className="text-xs text-gray-400 mt-1">
              প্রথম মন্তব্য যোগ করতে উপরের বাটনটি ক্লিক করুন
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

      {/* Remark Modal */}
      {isRemarkModalOpen && (
        <div className="fixed inset-0 z-[999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          {/* Background overlay */}
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsRemarkModalOpen(false)}></div>

          {/* Modal panel */}
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
              <form onSubmit={handleSubmitRemark}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingRemark ? 'মন্তব্য সম্পাদনা করুন' : 'নতুন মন্তব্য যোগ করুন'}
                    </h3>
                    <button type="button" onClick={() => setIsRemarkModalOpen(false)}>
                      <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-500" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        শিরোনাম *
                      </label>
                      <input
                        type="text"
                        required
                        value={remarkForm.title}
                        onChange={(e) => setRemarkForm({ ...remarkForm, title: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="মন্তব্যের শিরোনাম লিখুন"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        মন্তব্যের ধরন
                      </label>
                      <select
                        value={remarkForm.remark_type}
                        onChange={(e) => setRemarkForm({ ...remarkForm, remark_type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        <option value="general">সাধারণ</option>
                        <option value="behavior">আচরণ</option>
                        <option value="academic">শিক্ষাগত</option>
                        <option value="discipline">শৃঙ্খলা</option>
                        <option value="achievement">সাফল্য</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        বিষয়বস্তু *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={remarkForm.content}
                        onChange={(e) => setRemarkForm({ ...remarkForm, content: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="বিস্তারিত মন্তব্য লিখুন"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="is_positive"
                          checked={remarkForm.is_positive}
                          onChange={(e) => setRemarkForm({ ...remarkForm, is_positive: e.target.checked })}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor="is_positive" className="ml-2 block text-sm text-gray-900">
                          ইতিবাচক মন্তব্য
                        </label>
                      </div>

                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          id="is_private"
                          checked={remarkForm.is_private}
                          onChange={(e) => setRemarkForm({ ...remarkForm, is_private: e.target.checked })}
                          className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                        />
                        <label htmlFor="is_private" className="ml-2 block text-sm text-gray-900">
                          ব্যক্তিগত মন্তব্য (শুধু আপনি দেখতে পারবেন)
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:text-sm"
                  >
                    {editingRemark ? 'আপডেট করুন' : 'যোগ করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRemarkModalOpen(false)}
                    className="mt-3 sm:mt-0 w-full sm:w-auto inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:text-sm"
                  >
                    বাতিল
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Profile Picture Upload Modal */}
      {showProfileUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Profile Picture আপডেট করুন</h2>
                <button
                  onClick={() => {
                    setShowProfileUploadModal(false);
                    setProfilePictureFile(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  শিক্ষার্থী: <span className="font-semibold">{student.name}</span>
                </p>
                {student.profile_picture && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">বর্তমান Profile Picture:</p>
                    <img
                      src={`${process.env.NEXT_PUBLIC_BACK_URL}/uploads/profiles/${student.profile_picture}`}
                      alt={student.name}
                      className="h-32 w-32 rounded-full object-cover border-2 border-gray-200 mx-auto"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  নতুন Profile Picture নির্বাচন করুন
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setProfilePictureFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-50 file:text-indigo-700
                    hover:file:bg-indigo-100
                    cursor-pointer"
                />
                {profilePictureFile && (
                  <div className="mt-4">
                    <p className="text-sm text-green-600 mb-2">✓ নির্বাচিত ফাইল: {profilePictureFile.name}</p>
                    <img
                      src={URL.createObjectURL(profilePictureFile)}
                      alt="Preview"
                      className="h-32 w-32 rounded-full object-cover border-2 border-gray-200 mx-auto"
                    />
                  </div>
                )}
                <p className="mt-2 text-xs text-gray-500">
                  সর্বোচ্চ 5MB, শুধুমাত্র image files (JPG, PNG, etc.)
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowProfileUploadModal(false);
                    setProfilePictureFile(null);
                  }}
                  disabled={uploadingProfile}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={handleProfileUpload}
                  disabled={uploadingProfile || !profilePictureFile}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {uploadingProfile ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      আপলোড হচ্ছে...
                    </>
                  ) : (
                    <>
                      <PhotoIcon className="h-5 w-5" />
                      আপলোড করুন
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

