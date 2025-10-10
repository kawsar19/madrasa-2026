'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { examAPI, classAPI, subjectAPI } from '@/lib/api';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
  AcademicCapIcon,
  ClockIcon,
  CheckCircleIcon,
  DocumentTextIcon,
} from '@heroicons/react/24/outline';

interface Exam {
  id: number;
  name: string;
  description?: string;
  exam_type?: string;
  start_date: string;
  end_date: string;
  total_marks: number;
  pass_marks: number;
  is_active: boolean;
  examSubjects?: Array<{ 
    subject: { 
      id: number; 
      name: string;
      class_id: number;
      class: { id: number; name: string };
    } 
  }>;
  _count?: { results: number };
}

interface Class {
  id: number;
  name: string;
}

interface Subject {
  id: number;
  name: string;
  class_id: number;
}

export default function ExamsPage() {
  const { user } = useAuth();
  const [exams, setExams] = useState<Exam[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [filteredSubjects, setFilteredSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [stats, setStats] = useState({
    total_exams: 0,
    upcoming_exams: 0,
    ongoing_exams: 0,
    completed_exams: 0,
  });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    exam_type: 'mid_term',
    start_date: '',
    end_date: '',
    total_marks: '100',
    pass_marks: '40',
  });
  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [selectedClasses, setSelectedClasses] = useState<number[]>([]);

  useEffect(() => {
    if (user?.madrasa_id) {
      fetchExams();
      fetchClasses();
      fetchSubjects();
      fetchStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.madrasa_id]);

  useEffect(() => {
    // Filter subjects by selected classes
    if (selectedClasses.length > 0) {
      const filtered = subjects.filter(
        (subject) => selectedClasses.includes(subject.class_id)
      );
      setFilteredSubjects(filtered);
      
      // Remove subjects that belong to deselected classes
      const validSubjects = selectedSubjects.filter(id => 
        filtered.some(s => s.id === id)
      );
      if (validSubjects.length !== selectedSubjects.length) {
        setSelectedSubjects(validSubjects);
      }
    } else {
      setFilteredSubjects([]);
      setSelectedSubjects([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClasses, subjects]);

  const fetchExams = async () => {
    try {
      setLoading(true);
      const response = await examAPI.getAll({ madrasa_id: user?.madrasa_id });
      setExams(response.data.data);
    } catch (error) {
      console.error('Error fetching exams:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = async () => {
    try {
      const response = await subjectAPI.getAll();
      setSubjects(response.data.data);
    } catch (error) {
      console.error('Error fetching subjects:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await examAPI.getStats(user?.madrasa_id);
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedSubjects.length === 0) {
      alert('অন্তত একটি বিষয় নির্বাচন করুন');
      return;
    }

    try {
      if (editingExam) {
        await examAPI.update(editingExam.id, {
          name: formData.name,
          description: formData.description,
          exam_type: formData.exam_type,
          start_date: formData.start_date,
          end_date: formData.end_date,
          total_marks: parseInt(formData.total_marks),
          pass_marks: parseInt(formData.pass_marks),
        });
        alert('পরীক্ষা সফলভাবে আপডেট করা হয়েছে');
      } else {
        await examAPI.create({
          ...formData,
          subject_ids: selectedSubjects,  // Multiple subjects from multiple classes
          total_marks: parseInt(formData.total_marks),
          pass_marks: parseInt(formData.pass_marks),
        });
        alert('পরীক্ষা সফলভাবে তৈরি করা হয়েছে');
      }

      setIsModalOpen(false);
      resetForm();
      fetchExams();
      fetchStats();
    } catch (error) {
      console.error('Error saving exam:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (exam: Exam) => {
    setEditingExam(exam);
    setFormData({
      name: exam.name,
      description: exam.description || '',
      exam_type: exam.exam_type || 'mid_term',
      start_date: exam.start_date.split('T')[0],
      end_date: exam.end_date.split('T')[0],
      total_marks: exam.total_marks.toString(),
      pass_marks: exam.pass_marks.toString(),
    });
    // Set selected subjects and classes from exam
    const subjects = exam.examSubjects?.map(es => es.subject.id) || [];
    const classes = [...new Set(exam.examSubjects?.map(es => es.subject.class_id) || [])];
    
    setSelectedSubjects(subjects);
    setSelectedClasses(classes);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই পরীক্ষা মুছে ফেলতে চান?')) return;

    try {
      await examAPI.delete(id);
      alert('পরীক্ষা সফলভাবে মুছে ফেলা হয়েছে');
      fetchExams();
      fetchStats();
    } catch (error) {
      console.error('Error deleting exam:', error);
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || 'পরীক্ষা মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      exam_type: 'mid_term',
      start_date: '',
      end_date: '',
      total_marks: '100',
      pass_marks: '40',
    });
    setSelectedSubjects([]);
    setSelectedClasses([]);
    setEditingExam(null);
  };

  const getExamStatus = (exam: Exam) => {
    const now = new Date();
    const startDate = new Date(exam.start_date);
    const endDate = new Date(exam.end_date);

    if (now < startDate) return { status: 'আসন্ন', color: 'text-blue-600 bg-blue-50' };
    if (now >= startDate && now <= endDate) return { status: 'চলমান', color: 'text-green-600 bg-green-50' };
    return { status: 'সম্পন্ন', color: 'text-gray-600 bg-gray-50' };
  };

  const examTypes = [
    { value: 'mid_term', label: 'মধ্যবার্ষিক' },
    { value: 'final', label: 'বার্ষিক' },
    { value: 'class_test', label: 'ক্লাস টেস্ট' },
    { value: 'monthly', label: 'মাসিক' },
    { value: 'annual', label: 'বার্ষিক পরীক্ষা' },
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
      {/* Remove debug info and replace with a clean, non-intrusive modal trigger */}
      {/* Modal trigger button is already present in the header below, so nothing extra is needed here */}
      
      {/* Header */}
      <div className="mb-6 sm:mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">পরীক্ষা ব্যবস্থাপনা</h1>
          <p className="mt-1 text-sm text-gray-600">পরীক্ষা তৈরি, আপডেট এবং পরিচালনা করুন</p>
        </div>
        <button
          onClick={() => {
            console.log('Button clicked!');
            resetForm();
            setIsModalOpen(true);
            console.log('Modal should be open now');
          }}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
        >
          <PlusIcon className="h-5 w-5" />
          নতুন পরীক্ষা
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-indigo-500 rounded-md p-3">
              <AcademicCapIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">মোট পরীক্ষা</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-blue-500 rounded-md p-3">
              <ClockIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">আসন্ন</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.upcoming_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-green-500 rounded-md p-3">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">চলমান</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.ongoing_exams}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow">
          <div className="flex items-center">
            <div className="flex-shrink-0 bg-gray-500 rounded-md p-3">
              <CheckCircleIcon className="h-6 w-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">সম্পন্ন</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.completed_exams}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Exams List */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  পরীক্ষার নাম
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  ক্লাসসমূহ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden md:table-cell">
                  বিষয়সমূহ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider hidden sm:table-cell">
                  তারিখ
                </th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  অবস্থা
                </th>
                <th className="px-4 sm:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {exams.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                    কোন পরীক্ষা পাওয়া যায়নি
                  </td>
                </tr>
              ) : (
                exams.map((exam) => {
                  const status = getExamStatus(exam);
                  return (
                    <tr key={exam.id} className="hover:bg-gray-50">
                      <td className="px-4 sm:px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{exam.name}</div>
                          {/* Mobile: Show classes */}
                          <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                            {[...new Set(exam.examSubjects?.map(es => es.subject.class.name))].map((className, idx) => (
                              <span key={idx} className="inline-block px-2 py-0.5 text-xs bg-green-100 text-green-800 rounded">
                                {className}
                              </span>
                            ))}
                          </div>
                          {/* Mobile: Show few subjects */}
                          <div className="flex flex-wrap gap-1 mt-1 md:hidden">
                            {exam.examSubjects?.slice(0, 2).map((es, idx) => (
                              <span key={idx} className="inline-block px-2 py-0.5 text-xs bg-blue-100 text-blue-800 rounded">
                                {es.subject.name}
                              </span>
                            ))}
                            {(exam.examSubjects?.length || 0) > 2 && (
                              <span className="inline-block px-2 py-0.5 text-xs bg-gray-100 text-gray-600 rounded">
                                +{(exam.examSubjects?.length || 0) - 2}
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500 sm:hidden mt-1">
                            {new Date(exam.start_date).toLocaleDateString('bn-BD')} - {new Date(exam.end_date).toLocaleDateString('bn-BD')}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {[...new Set(exam.examSubjects?.map(es => es.subject.class.name))].map((className, idx) => (
                            <span key={idx} className="inline-block px-2 py-1 text-xs bg-green-100 text-green-800 rounded font-medium">
                              {className}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {exam.examSubjects?.map((es, idx) => (
                            <span key={idx} className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded">
                              {es.subject.name}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-sm text-gray-500 hidden sm:table-cell">
                        <div>{new Date(exam.start_date).toLocaleDateString('bn-BD')}</div>
                        <div className="text-xs">থেকে {new Date(exam.end_date).toLocaleDateString('bn-BD')}</div>
                      </td>
                      <td className="px-4 sm:px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${status.color}`}>
                          {status.status}
                        </span>
                      </td>
                      <td className="px-4 sm:px-6 py-4 text-right text-sm font-medium">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/dashboard/exams/${exam.id}/admit-cards`}
                            className="text-green-600 hover:text-green-900"
                            title="Admit Cards"
                          >
                            <DocumentTextIcon className="h-5 w-5" />
                          </Link>
                          <button
                            onClick={() => handleEdit(exam)}
                            className="text-indigo-600 hover:text-indigo-900"
                            title="Edit"
                          >
                            <PencilIcon className="h-5 w-5" />
                          </button>
                          <button
                            onClick={() => handleDelete(exam.id)}
                            className="text-red-600 hover:text-red-900"
                            title="Delete"
                          >
                            <TrashIcon className="h-5 w-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
          {/* Background overlay */}
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={() => setIsModalOpen(false)}></div>

          {/* Modal panel */}
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full">
              <form onSubmit={handleSubmit}>
                <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium text-gray-900">
                      {editingExam ? 'পরীক্ষা সম্পাদনা করুন' : 'নতুন পরীক্ষা তৈরি করুন'}
                    </h3>
                    <button type="button" onClick={() => setIsModalOpen(false)}>
                      <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-500" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পরীক্ষার নাম *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পরীক্ষার ধরন
                      </label>
                      <select
                        value={formData.exam_type}
                        onChange={(e) => setFormData({ ...formData, exam_type: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      >
                        {examTypes.map((type) => (
                          <option key={type.value} value={type.value}>
                            {type.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Class-wise Subject Selection */}
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        ক্লাস ও বিষয় নির্বাচন করুন * <span className="text-xs text-gray-500">(একাধিক ক্লাস এবং বিষয় নির্বাচন করতে পারেন)</span>
                      </label>
                      
                      <div className="border border-gray-300 rounded-md p-4 max-h-96 overflow-y-auto bg-gray-50">
                        {classes.length > 0 ? (
                          <div className="space-y-4">
                            {classes.map((cls) => {
                              const classSubjects = subjects.filter(s => s.class_id === cls.id);
                              const isClassSelected = selectedClasses.includes(cls.id);
                              const classSubjectsCount = classSubjects.filter(s => selectedSubjects.includes(s.id)).length;
                              
                              return (
                                <div key={cls.id} className="bg-white border border-gray-200 rounded-lg p-3">
                                  {/* Class Header with Checkbox */}
                                  <label className="flex items-center p-2 hover:bg-indigo-50 rounded cursor-pointer mb-2 bg-green-50">
                                    <input
                                      type="checkbox"
                                      checked={isClassSelected}
                                      onChange={(e) => {
                                        if (e.target.checked) {
                                          setSelectedClasses([...selectedClasses, cls.id]);
                                        } else {
                                          setSelectedClasses(selectedClasses.filter(id => id !== cls.id));
                                          // Also remove all subjects from this class
                                          setSelectedSubjects(selectedSubjects.filter(
                                            id => !classSubjects.find(s => s.id === id)
                                          ));
                                        }
                                      }}
                                      className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                    />
                                    <span className="ml-3 text-sm font-semibold text-gray-900">
                                      {cls.name}
                                    </span>
                                    {classSubjectsCount > 0 && (
                                      <span className="ml-2 text-xs text-green-600">
                                        ({classSubjectsCount} টি বিষয় নির্বাচিত)
                                      </span>
                                    )}
                                  </label>
                                  
                                  {/* Subjects under this class */}
                                  {isClassSelected && classSubjects.length > 0 && (
                                    <div className="pl-6 space-y-1 border-l-2 border-green-200 ml-2">
                                      {classSubjects.map((subject) => (
                                        <label
                                          key={subject.id}
                                          className="flex items-center p-2 hover:bg-indigo-50 rounded cursor-pointer transition-colors"
                                        >
                                          <input
                                            type="checkbox"
                                            checked={selectedSubjects.includes(subject.id)}
                                            onChange={(e) => {
                                              if (e.target.checked) {
                                                setSelectedSubjects([...selectedSubjects, subject.id]);
                                              } else {
                                                setSelectedSubjects(selectedSubjects.filter(id => id !== subject.id));
                                              }
                                            }}
                                            className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                          />
                                          <span className="ml-3 text-sm text-gray-700">{subject.name}</span>
                                        </label>
                                      ))}
                                    </div>
                                  )}
                                  
                                  {isClassSelected && classSubjects.length === 0 && (
                                    <p className="text-xs text-gray-500 pl-6 italic">এই ক্লাসে কোন বিষয় নেই</p>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-sm text-gray-500 text-center">কোন ক্লাস পাওয়া যায়নি</p>
                        )}
                      </div>
                      
                      {/* Summary */}
                      {(selectedClasses.length > 0 || selectedSubjects.length > 0) && (
                        <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-md">
                          <div className="flex items-center justify-between">
                            <div className="text-xs">
                              <span className="font-medium text-green-800">
                                ✓ {selectedClasses.length} টি ক্লাস, {selectedSubjects.length} টি বিষয় নির্বাচিত
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedClasses([]);
                                setSelectedSubjects([]);
                              }}
                              className="text-xs text-red-600 hover:text-red-800 font-medium"
                            >
                              সব সাফ করুন
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        শুরুর তারিখ *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.start_date}
                        onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        শেষের তারিখ *
                      </label>
                      <input
                        type="date"
                        required
                        value={formData.end_date}
                        onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        মোট নম্বর *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.total_marks}
                        onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        পাশ নম্বর *
                      </label>
                      <input
                        type="number"
                        required
                        min="1"
                        value={formData.pass_marks}
                        onChange={(e) => setFormData({ ...formData, pass_marks: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        বিবরণ
                      </label>
                      <textarea
                        rows={3}
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      ></textarea>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse gap-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none sm:text-sm"
                  >
                    {editingExam ? 'আপডেট করুন' : 'তৈরি করুন'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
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
    </div>
  );
}

