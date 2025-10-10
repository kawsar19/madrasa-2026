'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { teacherAPI } from '@/lib/api';
import { hasPermission } from '@/lib/permissions';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  CalendarIcon,
  PhotoIcon,
} from '@heroicons/react/24/outline';

interface Teacher {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string;
  madrasa_id: number;
  age: number;
  profile_picture: string | null;
  is_active: boolean;
  has_edit_permission: boolean;
  father_name?: string;
  mother_name?: string;
  village?: string;
  union?: string;
  upozilla?: string;
  district?: string;
  gender?: 'male' | 'female' | 'other';
  created_at: string;
  updated_at: string;
  madrasa?: {
    id: number;
    name: string;
    address: string;
  };
}

interface TeacherFormData {
  name: string;
  email: string;
  password: string;
  phone: string;
  age: string;
  has_edit_permission: boolean;
  father_name: string;
  mother_name: string;
  village: string;
  union: string;
  upozilla: string;
  district: string;
  gender: string;
  profile_picture?: File;
}

const TeachersPage: React.FC = () => {
  const { user } = useAuth();
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [formData, setFormData] = useState<TeacherFormData>({
    name: '',
    email: '',
    password: '',
    phone: '',
    age: '',
    has_edit_permission: false,
    father_name: '',
    mother_name: '',
    village: '',
    union: '',
    upozilla: '',
    district: '',
    gender: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const canManage = hasPermission(user, 'manage_teachers');
  const canView = hasPermission(user, 'view_teachers');

  useEffect(() => {
    if (canView) {
      fetchTeachers();
    }
  }, [canView]);

  const fetchTeachers = async () => {
    try {
      setLoading(true);
      const response = await teacherAPI.getAll();
      setTeachers(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch teachers');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;

    try {
      setSubmitting(true);
      
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('email', formData.email);
      submitData.append('password', formData.password);
      submitData.append('phone', formData.phone);
      submitData.append('age', formData.age);
      submitData.append('has_edit_permission', formData.has_edit_permission.toString());
      submitData.append('father_name', formData.father_name);
      submitData.append('mother_name', formData.mother_name);
      submitData.append('village', formData.village);
      submitData.append('union', formData.union);
      submitData.append('upozilla', formData.upozilla);
      submitData.append('district', formData.district);
      submitData.append('gender', formData.gender);
      
      if (formData.profile_picture) {
        submitData.append('profile_picture', formData.profile_picture);
      }

      if (editingTeacher) {
        // Update teacher
        await teacherAPI.update(editingTeacher.id, submitData);
      } else {
        // Create teacher
        await teacherAPI.create(submitData);
      }

      setShowModal(false);
      setEditingTeacher(null);
      setFormData({ 
        name: '', 
        email: '', 
        password: '', 
        phone: '', 
        age: '',
        has_edit_permission: false,
        father_name: '',
        mother_name: '',
        village: '',
        union: '',
        upozilla: '',
        district: '',
        gender: '',
      });
      fetchTeachers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save teacher');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setFormData({
      name: teacher.name,
      email: teacher.email,
      password: '', // Don't pre-fill password
      phone: teacher.phone || '',
      age: teacher.age?.toString() || '',
      has_edit_permission: teacher.has_edit_permission || false,
      father_name: teacher.father_name || '',
      mother_name: teacher.mother_name || '',
      village: teacher.village || '',
      union: teacher.union || '',
      upozilla: teacher.upozilla || '',
      district: teacher.district || '',
      gender: teacher.gender || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!canManage || !confirm('Are you sure you want to delete this teacher?')) return;

    try {
      await teacherAPI.delete(id);
      fetchTeachers();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete teacher');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData(prev => ({ ...prev, profile_picture: file }));
    }
  };

  const getProfilePictureUrl = (teacher: Teacher) => {
    if (teacher.profile_picture) {
      return `http://localhost:8000/uploads/profiles/${teacher.profile_picture}`;
    }
    return null;
  };

  if (!canView) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Access Denied</h2>
          <p className="text-red-600">You don't have permission to view teachers.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">শিক্ষক তালিকা</h1>
          <p className="text-gray-600">মাদরাসার শিক্ষকদের তালিকা এবং ব্যবস্থাপনা</p>
        </div>
        {canManage && (
          <button
            onClick={() => {
              setEditingTeacher(null);
              setFormData({ 
                name: '', 
                email: '', 
                password: '', 
                phone: '', 
                age: '',
                has_edit_permission: false,
                father_name: '',
                mother_name: '',
                village: '',
                union: '',
                upozilla: '',
                district: '',
                gender: '',
              });
              setShowModal(true);
            }}
            className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            নতুন শিক্ষক যোগ করুন
          </button>
        )}
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">{error}</p>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            মোট শিক্ষক: {teachers.length}
          </h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {teachers.length === 0 ? (
            <div className="px-6 py-12 text-center">
              <UserIcon className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">কোন শিক্ষক নেই</h3>
              <p className="mt-1 text-sm text-gray-500">
                {canManage ? 'নতুন শিক্ষক যোগ করুন' : 'এখনও কোন শিক্ষক যোগ করা হয়নি'}
              </p>
            </div>
          ) : (
            teachers.map((teacher) => (
              <div key={teacher.id} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      {getProfilePictureUrl(teacher) ? (
                        <img
                          className="h-12 w-12 rounded-full object-cover"
                          src={getProfilePictureUrl(teacher)!}
                          alt={teacher.name}
                        />
                      ) : (
                        <div className="h-12 w-12 rounded-full bg-gray-300 flex items-center justify-center">
                          <UserIcon className="h-6 w-6 text-gray-600" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {teacher.name}
                        </p>
                        {!teacher.is_active && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            নিষ্ক্রিয়
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 mt-1">
                        <div className="flex items-center text-sm text-gray-500">
                          <EnvelopeIcon className="h-4 w-4 mr-1" />
                          {teacher.email}
                        </div>
                        {teacher.phone && (
                          <div className="flex items-center text-sm text-gray-500">
                            <PhoneIcon className="h-4 w-4 mr-1" />
                            {teacher.phone}
                          </div>
                        )}
                        {teacher.age && (
                          <div className="flex items-center text-sm text-gray-500">
                            <CalendarIcon className="h-4 w-4 mr-1" />
                            {teacher.age} বছর
                          </div>
                        )}
                        {teacher.gender && (
                          <div className="flex items-center text-sm text-gray-500">
                            <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                              {teacher.gender === 'male' ? 'পুরুষ' : teacher.gender === 'female' ? 'মহিলা' : 'অন্যান্য'}
                            </span>
                          </div>
                        )}
                        {teacher.has_edit_permission && (
                          <div className="flex items-center text-sm text-gray-500">
                            <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                              সম্পাদনা অনুমতি
                            </span>
                          </div>
                        )}
                      </div>
                      {(teacher.father_name || teacher.mother_name || teacher.village || teacher.district) && (
                        <div className="mt-2 text-xs text-gray-400">
                          {teacher.father_name && <span>পিতা: {teacher.father_name}</span>}
                          {teacher.mother_name && <span className="ml-4">মাতা: {teacher.mother_name}</span>}
                          {teacher.village && <span className="ml-4">গ্রাম: {teacher.village}</span>}
                          {teacher.district && <span className="ml-4">জেলা: {teacher.district}</span>}
                        </div>
                      )}
                    </div>
                  </div>
                  {canManage && (
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(teacher)}
                        className="p-2 text-indigo-600 hover:text-indigo-900 hover:bg-indigo-50 rounded-lg"
                        title="সম্পাদনা করুন"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(teacher.id)}
                        className="p-2 text-red-600 hover:text-red-900 hover:bg-red-50 rounded-lg"
                        title="মুছে ফেলুন"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && canManage && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {editingTeacher ? 'শিক্ষক সম্পাদনা করুন' : 'নতুন শিক্ষক যোগ করুন'}
              </h3>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    নাম *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ইমেইল *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                {!editingTeacher && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      পাসওয়ার্ড *
                    </label>
                    <input
                      type="password"
                      required
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    ফোন নম্বর
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    বয়স
                  </label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    লিঙ্গ
                  </label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">লিঙ্গ নির্বাচন করুন</option>
                    <option value="male">পুরুষ</option>
                    <option value="female">মহিলা</option>
                    <option value="other">অন্যান্য</option>
                  </select>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="has_edit_permission"
                    checked={formData.has_edit_permission}
                    onChange={(e) => setFormData(prev => ({ ...prev, has_edit_permission: e.target.checked }))}
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="has_edit_permission" className="ml-2 block text-sm text-gray-700">
                    সম্পাদনা অনুমতি
                  </label>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      পিতার নাম
                    </label>
                    <input
                      type="text"
                      value={formData.father_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, father_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      মাতার নাম
                    </label>
                    <input
                      type="text"
                      value={formData.mother_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, mother_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    গ্রাম
                  </label>
                  <input
                    type="text"
                    value={formData.village}
                    onChange={(e) => setFormData(prev => ({ ...prev, village: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ইউনিয়ন
                    </label>
                    <input
                      type="text"
                      value={formData.union}
                      onChange={(e) => setFormData(prev => ({ ...prev, union: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      উপজেলা
                    </label>
                    <input
                      type="text"
                      value={formData.upozilla}
                      onChange={(e) => setFormData(prev => ({ ...prev, upozilla: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    জেলা
                  </label>
                  <input
                    type="text"
                    value={formData.district}
                    onChange={(e) => setFormData(prev => ({ ...prev, district: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    প্রোফাইল ছবি
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    <PhotoIcon className="h-5 w-5 text-gray-400" />
                  </div>
                </div>

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-md hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {submitting ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ করুন'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersPage;
