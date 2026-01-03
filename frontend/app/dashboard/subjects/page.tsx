'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { subjectAPI, classAPI } from '@/lib/api';
import { Subject, Class } from '@/lib/types';
import { hasPermission } from '@/lib/permissions';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

export default function SubjectsPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
  const [selectedClass, setSelectedClass] = useState<number | null>(null);

  // Check if user can edit/delete subjects
  const canEditDeleteSubjects = hasPermission(user, 'edit_delete_subjects');

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    class_id: 0,
  });

  const fetchClasses = async () => {
    try {
      const response = await classAPI.getAll();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchSubjects = useCallback(async () => {
    try {
      setLoading(true);
      if (selectedClass) {
        const response = await subjectAPI.getByClass(selectedClass);
        setSubjects(response.data.data);
      } else {
        const response = await subjectAPI.getAll();
        setSubjects(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching subjects:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedClass]);

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
  }, [fetchSubjects]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchSubjects();
      return;
    }

    try {
      const response = await subjectAPI.search(searchQuery);
      setSubjects(response.data.data);
    } catch (error) {
      console.error('Error searching subjects:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSubject) {
        await subjectAPI.update(editingSubject.id, formData);
      } else {
        await subjectAPI.create(formData);
      }
      setShowModal(false);
      resetForm();
      fetchSubjects();
    } catch (error) {
      console.error('Error saving subject:', error);
    }
  };

  const handleDelete = async (id: number) => {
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

  const resetForm = () => {
    setFormData({ name: '', description: '', class_id: 0 });
    setEditingSubject(null);
  };

  const openEditModal = (subject: Subject) => {
    setEditingSubject(subject);
    setFormData({
      name: subject.name,
      description: subject.description || '',
      class_id: subject.class_id,
    });
    setShowModal(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">বিষয় ম্যানেজমেন্ট</h1>
          <p className="mt-2 text-gray-600">
            {canEditDeleteSubjects 
              ? 'সকল বিষয় দেখুন এবং পরিচালনা করুন' 
              : 'সকল বিষয় দেখুন (শুধুমাত্র দেখার অনুমতি)'
            }
          </p>
        </div>
        {canEditDeleteSubjects && (
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            নতুন বিষয়
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Search */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="বিষয় খুঁজুন..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <button
            onClick={handleSearch}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
          >
            খুঁজুন
          </button>
        </div>

        {/* Class Filter */}
        <div>
          <select
            value={selectedClass || ''}
            onChange={(e) => setSelectedClass(e.target.value ? parseInt(e.target.value) : null)}
            className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-lg form-input"
          >
            <option value="">সকল ক্লাস</option>
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.map((subject) => (
          <div
            key={subject.id}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">{subject.name}</h3>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    subject.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {subject.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                </span>
              </div>

              {subject.description && (
                <p className="mt-2 text-sm text-gray-600">{subject.description}</p>
              )}

              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-600">
                  <span className="font-medium">ক্লাস:</span> {subject?.class?.name}
                </p>
                {subject.teacher_name && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">শিক্ষক:</span> {subject.teacher_name}
                  </p>
                )}
              </div>

              {canEditDeleteSubjects && (
                <div className="mt-6 flex gap-2">
                  <button
                    onClick={() => openEditModal(subject)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <PencilIcon className="h-4 w-4 mr-1" />
                    সম্পাদনা
                  </button>
                  <button
                    onClick={() => handleDelete(subject.id)}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                  >
                    <TrashIcon className="h-4 w-4 mr-1" />
                    মুছুন
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {subjects.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">কোনো বিষয় পাওয়া যায়নি</p>
        </div>
      )}

      {/* Modal */}
      {showModal && canEditDeleteSubjects && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingSubject ? 'বিষয় সম্পাদনা করুন' : 'নতুন বিষয় তৈরি করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  বিষয়ের নাম *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  বিবরণ
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ক্লাস <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.class_id}
                  onChange={(e) =>
                    setFormData({ ...formData, class_id: parseInt(e.target.value) })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                >
                  <option value={0}>ক্লাস নির্বাচন করুন</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  {editingSubject ? 'আপডেট করুন' : 'তৈরি করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

