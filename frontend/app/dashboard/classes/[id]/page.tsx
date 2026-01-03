'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { classAPI, subjectAPI, studentAPI, teacherAPI } from '@/lib/api';
import { Class, Subject, Student } from '@/lib/types';
import { useAuth } from '@/context/AuthContext';
import { hasPermission } from '@/lib/permissions';
import {
  ArrowLeftIcon,
  UserGroupIcon,
  BookOpenIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  AcademicCapIcon,
  UserPlusIcon,
  UserIcon,
  CheckIcon,
} from '@heroicons/react/24/outline';

interface ClassWithDetails extends Class {
  teacher?: {
    id: number;
    name: string;
    email: string;
  };
  enrollments?: Array<{
    id: number;
    student_id: number;
    enrolled_at: string;
    student: {
      id: number;
      name: string;
      email: string;
      phone?: string;
    };
  }>;
}

export default function ClassDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const classId = parseInt(params.id as string);

  const [classData, setClassData] = useState<ClassWithDetails | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [availableStudents, setAvailableStudents] = useState<Student[]>([]);
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([]);
  const [enrollingStudents, setEnrollingStudents] = useState(false);
  
  // Teacher assignment states
  const [showTeacherAssignmentModal, setShowTeacherAssignmentModal] = useState(false);
  const [availableTeachers, setAvailableTeachers] = useState<any[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | null>(null);
  const [assigningTeacher, setAssigningTeacher] = useState(false);

  const [subjectFormData, setSubjectFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    fetchClassDetails();
    fetchSubjects();
  }, [classId]);

  const fetchClassDetails = async () => {
    try {
      const response = await classAPI.getStudents(classId);
      setClassData(response.data.data);
    } catch (error) {
      console.error('Error fetching class details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await subjectAPI.getByClass(classId);
      console.log('Subjects for class:', response.data);
      setSubjects(response.data.data || []);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const handleSubjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = {
        ...subjectFormData,
        class_id: classId,
      };

      if (editingSubject) {
        await subjectAPI.update(editingSubject.id, data);
      } else {
        await subjectAPI.create(data);
      }

      setShowSubjectModal(false);
      resetSubjectForm();
      fetchSubjects();
    } catch (error) {
      console.error('Error saving subject:', error);
      alert('বিষয় সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleDeleteSubject = async (id: number) => {
    if (confirm('আপনি কি নিশ্চিত এই বিষয়টি মুছে ফেলতে চান?')) {
      try {
        const response = await subjectAPI.delete(id);
        if (response.data.success) {
          alert('বিষয়টি সফলভাবে মুছে ফেলা হয়েছে!');
          fetchSubjects();
        }
      } catch (error: unknown) {
        console.error('Error deleting subject:', error);
        const errorMessage = error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'বিষয় মুছে ফেলতে সমস্যা হয়েছে'
          : 'বিষয় মুছে ফেলতে সমস্যা হয়েছে';
        alert(errorMessage);
      }
    }
  };

  const resetSubjectForm = () => {
    setSubjectFormData({ name: '', description: '' });
    setEditingSubject(null);
  };

  const openEditSubjectModal = (subject: Subject) => {
    setEditingSubject(subject);
    setSubjectFormData({
      name: subject.name,
      description: subject.description || '',
    });
    setShowSubjectModal(true);
  };

  const fetchAvailableStudents = async () => {
    try {
      const response = await studentAPI.getAll();
      if (response.data.success) {
        const allStudents = response.data.data?.students || response.data.data || [];
        
        // Filter out students already enrolled in this class
        const enrolledStudentIds = classData?.enrollments?.map(e => e.student_id) || [];
        const available = allStudents.filter(
          (student: Student) => !enrolledStudentIds.includes(student.id) && student.is_active
        );
        
        setAvailableStudents(available);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const handleOpenAddStudentModal = () => {
    fetchAvailableStudents();
    setShowAddStudentModal(true);
  };

  const handleSelectStudent = (studentId: number) => {
    setSelectedStudentIds(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllStudents = () => {
    if (selectedStudentIds.length === availableStudents.length) {
      setSelectedStudentIds([]);
    } else {
      setSelectedStudentIds(availableStudents.map(s => s.id));
    }
  };

  const handleEnrollStudents = async () => {
    if (selectedStudentIds.length === 0) {
      alert('অনুগ্রহ করে কমপক্ষে একজন শিক্ষার্থী নির্বাচন করুন');
      return;
    }

    setEnrollingStudents(true);
    try {
      let successCount = 0;
      let errorCount = 0;

      for (const studentId of selectedStudentIds) {
        try {
          await studentAPI.enroll(studentId, classId);
          successCount++;
        } catch (error) {
          console.error(`Error enrolling student ${studentId}:`, error);
          errorCount++;
        }
      }

      alert(`${successCount} জন শিক্ষার্থী সফলভাবে ভর্তি হয়েছে!${errorCount > 0 ? `\n${errorCount} জনে সমস্যা হয়েছে।` : ''}`);
      
      setShowAddStudentModal(false);
      setSelectedStudentIds([]);
      fetchClassDetails(); // Refresh class data
    } catch (error) {
      console.error('Error enrolling students:', error);
      alert('শিক্ষার্থী ভর্তি করতে সমস্যা হয়েছে');
    } finally {
      setEnrollingStudents(false);
    }
  };

  // Teacher assignment functions
  const fetchAvailableTeachers = async () => {
    try {
      const response = await teacherAPI.getAll();
      if (response.data.success) {
        setAvailableTeachers(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
    }
  };

  const handleOpenTeacherAssignmentModal = () => {
    fetchAvailableTeachers();
    setShowTeacherAssignmentModal(true);
  };

  const handleAssignTeacher = async () => {
    if (!selectedTeacherId) {
      alert('অনুগ্রহ করে একজন শিক্ষক নির্বাচন করুন');
      return;
    }

    setAssigningTeacher(true);
    try {
      await classAPI.assignTeacher(classId, selectedTeacherId);
      alert('শিক্ষক সফলভাবে নিয়োগ দেওয়া হয়েছে!');
      setShowTeacherAssignmentModal(false);
      setSelectedTeacherId(null);
      fetchClassDetails(); // Refresh class data
    } catch (error) {
      console.error('Error assigning teacher:', error);
      alert('শিক্ষক নিয়োগ করতে সমস্যা হয়েছে');
    } finally {
      setAssigningTeacher(false);
    }
  };

  // Check if user can assign teachers
  const canAssignTeacher = hasPermission(user, 'manage_classes') || hasPermission(user, 'manage_teachers');

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!classData) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">ক্লাস পাওয়া যায়নি</p>
        <button
          onClick={() => router.push('/dashboard/classes')}
          className="mt-4 text-indigo-600 hover:text-indigo-700"
        >
          ফিরে যান
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/dashboard/classes')}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeftIcon className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{classData.name}</h1>
            <p className="text-gray-600 mt-1">ক্লাস বিস্তারিত তথ্য</p>
          </div>
        </div>
        <span
          className={`px-3 py-1 text-sm rounded-full ${
            classData.is_active
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {classData.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
        </span>
      </div>

      {/* Class Info Card */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">ক্লাসের তথ্য</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classData.description && (
            <div className="md:col-span-2">
              <p className="text-sm font-medium text-gray-500">বিবরণ</p>
              <p className="mt-1 text-gray-900">{classData.description}</p>
            </div>
          )}
          <div>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">শিক্ষক</p>
              {canAssignTeacher && (
                <button
                  onClick={handleOpenTeacherAssignmentModal}
                  className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                >
                  <UserIcon className="h-4 w-4" />
                  {classData.teacher ? 'পরিবর্তন করুন' : 'নিয়োগ দিন'}
                </button>
              )}
            </div>
            {classData.teacher ? (
              <div className="mt-1">
                <p className="text-gray-900">{classData.teacher.name}</p>
                <p className="text-sm text-gray-600">{classData.teacher.email}</p>
              </div>
            ) : (
              <p className="mt-1 text-gray-500 text-sm">কোন শিক্ষক নিয়োগ দেওয়া হয়নি</p>
            )}
          </div>
          {classData.start_date && (
            <div>
              <p className="text-sm font-medium text-gray-500">শুরুর তারিখ</p>
              <p className="mt-1 text-gray-900">
                {new Date(classData.start_date).toLocaleDateString('bn-BD')}
              </p>
            </div>
          )}
          {classData.end_date && (
            <div>
              <p className="text-sm font-medium text-gray-500">শেষের তারিখ</p>
              <p className="mt-1 text-gray-900">
                {new Date(classData.end_date).toLocaleDateString('bn-BD')}
              </p>
            </div>
          )}
          {classData.is_past_class && (
            <div>
              <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full bg-gray-100 text-gray-800">
                পুরাতন ক্লাস
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Enrolled Students */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <UserGroupIcon className="h-6 w-6 text-indigo-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                ভর্তিকৃত শিক্ষার্থী ({classData.enrollments?.length || 0})
              </h2>
            </div>
            <button
              onClick={handleOpenAddStudentModal}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700"
            >
              <UserPlusIcon className="h-5 w-5 mr-2" />
              শিক্ষার্থী যোগ করুন
            </button>
          </div>
        </div>

        <div className="p-6">
          {classData.enrollments && classData.enrollments.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      নাম
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ইমেইল
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ফোন
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      স্ট্যাটাস
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ভর্তির তারিখ
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {classData.enrollments.map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-indigo-600">
                              {enrollment.student.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {enrollment.student.name}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {enrollment.student.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {enrollment.student.phone || '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                          enrollment.student.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {enrollment.student.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(enrollment.enrolled_at).toLocaleDateString('bn-BD')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">কোন শিক্ষার্থী নেই</h3>
              <p className="mt-1 text-sm text-gray-500">
                এই ক্লাসে এখনও কোন শিক্ষার্থী ভর্তি হয়নি।
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Subjects */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BookOpenIcon className="h-6 w-6 text-indigo-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                বিষয়সমূহ ({subjects.length})
              </h2>
            </div>
            <button
              onClick={() => setShowSubjectModal(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              নতুন বিষয়
            </button>
          </div>
        </div>

        <div className="p-6">
          {subjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {subjects.map((subject) => (
                <div
                  key={subject.id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <AcademicCapIcon className="h-5 w-5 text-indigo-600" />
                        <h3 className="text-lg font-semibold text-gray-900">
                          {subject.name}
                        </h3>
                      </div>
                      {subject.description && (
                        <p className="mt-2 text-sm text-gray-600">{subject.description}</p>
                      )}
                      <div className="mt-3 space-y-1">
                        {subject.teacher_name && (
                          <p className="text-sm text-gray-600">
                            <span className="font-medium">শিক্ষক:</span> {subject.teacher_name}
                          </p>
                        )}
                        <span
                          className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            subject.is_active
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {subject.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => openEditSubjectModal(subject)}
                      className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      <PencilIcon className="h-4 w-4 mr-1" />
                      সম্পাদনা
                    </button>
                    <button
                      onClick={() => handleDeleteSubject(subject.id)}
                      className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                    >
                      <TrashIcon className="h-4 w-4 mr-1" />
                      মুছুন
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <BookOpenIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">কোন বিষয় নেই</h3>
              <p className="mt-1 text-sm text-gray-500">
                এই ক্লাসে এখনও কোন বিষয় যোগ করা হয়নি।
              </p>
              <div className="mt-6">
                <button
                  onClick={() => setShowSubjectModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  নতুন বিষয় যোগ করুন
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Subject Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingSubject ? 'বিষয় সম্পাদনা করুন' : 'নতুন বিষয় যোগ করুন'}
            </h3>

            <form onSubmit={handleSubjectSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  বিষয়ের নাম <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={subjectFormData.name}
                  onChange={(e) =>
                    setSubjectFormData({ ...subjectFormData, name: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  placeholder="যেমন: বাংলা, ইংরেজি, গণিত"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  বিবরণ <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <textarea
                  value={subjectFormData.description}
                  onChange={(e) =>
                    setSubjectFormData({ ...subjectFormData, description: e.target.value })
                  }
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  placeholder="বিষয় সম্পর্কে বিস্তারিত লিখুন"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowSubjectModal(false);
                    resetSubjectForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  {editingSubject ? 'আপডেট করুন' : 'যোগ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  ক্লাসে শিক্ষার্থী যোগ করুন
                </h3>
                <button
                  onClick={() => {
                    setShowAddStudentModal(false);
                    setSelectedStudentIds([]);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              {selectedStudentIds.length > 0 && (
                <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    নির্বাচিত শিক্ষার্থী: {selectedStudentIds.length} জন
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {availableStudents.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="px-6 py-3 text-left">
                          <input
                            type="checkbox"
                            checked={selectedStudentIds.length === availableStudents.length && availableStudents.length > 0}
                            onChange={handleSelectAllStudents}
                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                          />
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          নাম
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ইমেইল
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ফোন
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          লিঙ্গ
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {availableStudents.map((student) => (
                        <tr 
                          key={student.id} 
                          className="hover:bg-gray-50 cursor-pointer"
                          onClick={() => handleSelectStudent(student.id)}
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <input
                              type="checkbox"
                              checked={selectedStudentIds.includes(student.id)}
                              onChange={() => handleSelectStudent(student.id)}
                              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                              onClick={(e) => e.stopPropagation()}
                            />
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-indigo-600">
                                  {student.name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {student.name}
                                </div>
                                {student.father_name && (
                                  <div className="text-xs text-gray-500">পিতা: {student.father_name}</div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.phone || '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {student.gender === 'male' ? 'ছেলে' : student.gender === 'female' ? 'মেয়ে' : student.gender || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <UserGroupIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">কোন শিক্ষার্থী নেই</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    সব শিক্ষার্থী ইতিমধ্যে এই ক্লাসে ভর্তি হয়েছে অথবা কোন সক্রিয় শিক্ষার্থী নেই।
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowAddStudentModal(false);
                    setSelectedStudentIds([]);
                  }}
                  disabled={enrollingStudents}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={handleEnrollStudents}
                  disabled={enrollingStudents || selectedStudentIds.length === 0}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {enrollingStudents ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      ভর্তি হচ্ছে...
                    </>
                  ) : (
                    <>
                      <UserPlusIcon className="h-5 w-5" />
                      ভর্তি করুন ({selectedStudentIds.length})
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Teacher Assignment Modal */}
      {showTeacherAssignmentModal && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  ক্লাসে শিক্ষক নিয়োগ দিন
                </h3>
                <button
                  onClick={() => {
                    setShowTeacherAssignmentModal(false);
                    setSelectedTeacherId(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-sm text-gray-600">
                এই ক্লাসের জন্য একজন শিক্ষক নির্বাচন করুন
              </p>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              {availableTeachers.length > 0 ? (
                <div className="space-y-3">
                  {availableTeachers.map((teacher) => (
                    <div
                      key={teacher.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedTeacherId === teacher.id
                          ? 'border-indigo-500 bg-indigo-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                      onClick={() => setSelectedTeacherId(teacher.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center">
                            <span className="text-sm font-medium text-indigo-600">
                              {teacher.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-gray-900">{teacher.name}</h4>
                            <p className="text-sm text-gray-600">{teacher.email}</p>
                            {teacher.phone && (
                              <p className="text-xs text-gray-500">ফোন: {teacher.phone}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center">
                          {selectedTeacherId === teacher.id && (
                            <CheckIcon className="h-5 w-5 text-indigo-600" />
                          )}
                          <input
                            type="radio"
                            name="teacher"
                            value={teacher.id}
                            checked={selectedTeacherId === teacher.id}
                            onChange={() => setSelectedTeacherId(teacher.id)}
                            className="ml-2 h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-2 text-sm font-medium text-gray-900">কোন শিক্ষক নেই</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    এই মাদরাসায় এখনও কোন সক্রিয় শিক্ষক নেই।
                  </p>
                </div>
              )}
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setShowTeacherAssignmentModal(false);
                    setSelectedTeacherId(null);
                  }}
                  disabled={assigningTeacher}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={handleAssignTeacher}
                  disabled={assigningTeacher || !selectedTeacherId}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {assigningTeacher ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      নিয়োগ হচ্ছে...
                    </>
                  ) : (
                    <>
                      <CheckIcon className="h-5 w-5" />
                      শিক্ষক নিয়োগ দিন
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

