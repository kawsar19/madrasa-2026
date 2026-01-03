'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { classAPI } from '@/lib/api';
import { Class } from '@/lib/types';
import { hasPermission } from '@/lib/permissions';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

export default function ClassesPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);

  // Check if user can edit/delete classes
  const canEditDeleteClasses = hasPermission(user, 'edit_delete_classes');

  const currentYear = new Date().getFullYear();
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_date: `${currentYear}-01-01`,
    end_date: `${currentYear}-12-31`,
    is_past_class: false,
  });

  useEffect(() => {
    fetchClasses();
  }, []);

  const fetchClasses = async () => {
    try {
      setLoading(true);
      const response = await classAPI.getAll();
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error fetching classes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchClasses();
      return;
    }

    try {
      const response = await classAPI.search(searchQuery);
      setClasses(response.data.data);
    } catch (error) {
      console.error('Error searching classes:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingClass) {
        await classAPI.update(editingClass.id, formData);
      } else {
        await classAPI.create(formData);
      }
      setShowModal(false);
      resetForm();
      fetchClasses();
    } catch (error) {
      console.error('Error saving class:', error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('আপনি কি নিশ্চিত এই ক্লাসটি মুছে ফেলতে চান?')) {
      try {
        await classAPI.delete(id);
        fetchClasses();
      } catch (error) {
        console.error('Error deleting class:', error);
      }
    }
  };

  const resetForm = () => {
    const currentYear = new Date().getFullYear();
    const startDate = `${currentYear}-01-01`;
    const endDate = `${currentYear}-12-31`;
    
    setFormData({ 
      name: '', 
      description: '', 
      start_date: startDate, 
      end_date: endDate, 
      is_past_class: false 
    });
    setEditingClass(null);
  };

  const openEditModal = (cls: Class) => {
    setEditingClass(cls);
    
    // Format dates for input[type="date"] (YYYY-MM-DD)
    const formatDateForInput = (dateString?: string) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    };
    
    setFormData({
      name: cls.name,
      description: cls.description || '',
      start_date: formatDateForInput(cls.start_date),
      end_date: formatDateForInput(cls.end_date),
      is_past_class: cls.is_past_class || false,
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
          <h1 className="text-3xl font-bold text-gray-900">ক্লাস ম্যানেজমেন্ট</h1>
          <p className="mt-2 text-gray-600">
            {canEditDeleteClasses 
              ? 'সকল ক্লাস দেখুন এবং পরিচালনা করুন' 
              : 'সকল ক্লাস দেখুন (শুধুমাত্র দেখার অনুমতি)'
            }
          </p>
        </div>
        {canEditDeleteClasses && (
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 sm:mt-0 inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            নতুন ক্লাস
          </button>
        )}
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="ক্লাস খুঁজুন..."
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
      </div>

      {/* Classes Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {classes.map((cls) => (
          <div
            key={cls.id}
            className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => router.push(`/dashboard/classes/${cls.id}`)}
          >
            <div className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">{cls.name}</h3>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    cls.is_active
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {cls.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                </span>
              </div>

              {cls.description && (
                <p className="mt-2 text-sm text-gray-600">{cls.description}</p>
              )}

              <div className="mt-4 space-y-2">
                {cls.teacher_name && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">শিক্ষক:</span> {cls.teacher_name}
                  </p>
                )}
                
                {/* Student and Subject Count */}
                <div className="flex gap-4 pt-2">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                      <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">শিক্ষার্থী</p>
                      <p className="text-sm font-semibold text-gray-900">{cls.enrolled_students || 0}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                      <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">বিষয়</p>
                      <p className="text-sm font-semibold text-gray-900">{cls.total_subjects || 0}</p>
                    </div>
                  </div>
                </div>
                
                {cls.start_date && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">শুরুর তারিখ:</span> {new Date(cls.start_date).toLocaleDateString('bn-BD')}
                  </p>
                )}
                {cls.end_date && (
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">শেষের তারিখ:</span> {new Date(cls.end_date).toLocaleDateString('bn-BD')}
                  </p>
                )}
                {cls.is_past_class && (
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                    পুরাতন ক্লাস
                  </span>
                )}
              </div>

              {canEditDeleteClasses && (
                <div className="mt-6 flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditModal(cls);
                    }}
                    className="flex-1 inline-flex justify-center items-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <PencilIcon className="h-4 w-4 mr-1" />
                    সম্পাদনা
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(cls.id);
                    }}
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

      {classes.length === 0 && !loading && (
        <div className="text-center py-12">
          <p className="text-gray-500">কোনো ক্লাস পাওয়া যায়নি</p>
        </div>
      )}

      {/* Modal */}
      {showModal && canEditDeleteClasses && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {editingClass ? 'ক্লাস সম্পাদনা করুন' : 'নতুন ক্লাস তৈরি করুন'}
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ক্লাসের নাম *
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
                  শুরুর তারিখ <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) =>
                    setFormData({ ...formData, start_date: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  শেষের তারিখ <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) =>
                    setFormData({ ...formData, end_date: e.target.value })
                  }
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="is_past_class"
                  checked={formData.is_past_class}
                  onChange={(e) =>
                    setFormData({ ...formData, is_past_class: e.target.checked })
                  }
                  className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                />
                <label htmlFor="is_past_class" className="ml-2 block text-sm font-medium text-gray-700">
                  পুরাতন ক্লাস চিহ্নিত করুন
                </label>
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
                  {editingClass ? 'আপডেট করুন' : 'তৈরি করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

