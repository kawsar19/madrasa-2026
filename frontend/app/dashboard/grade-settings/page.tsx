'use client';

import { useState, useEffect } from 'react';
import { PlusIcon, PencilIcon, TrashIcon, CheckIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface GradeSetting {
  id: number;
  grade_name: string;
  min_percentage: string;
  max_percentage: string;
  grade_point: string | null;
  display_order: number;
}

export default function GradeSettingsPage() {
  const [grades, setGrades] = useState<GradeSetting[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingGrade, setEditingGrade] = useState<GradeSetting | null>(null);
  const [formData, setFormData] = useState({
    grade_name: '',
    min_percentage: '',
    max_percentage: '',
    grade_point: '',
    display_order: ''
  });

  useEffect(() => {
    fetchGrades();
  }, []);

  const fetchGrades = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/grade-settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setGrades(data.data);
      }
    } catch (error) {
      console.error('Error fetching grades:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSetDefaultGrades = async (system: 'general' | 'aliya' | 'qawmi') => {
    if (!confirm(`${system} সিস্টেমের ডিফল্ট গ্রেড সেট করবেন? বর্তমান গ্রেডগুলো মুছে যাবে।`)) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/grade-settings/set-default/${system}`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        alert('✅ ' + data.message);
        fetchGrades();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      console.error('Error setting default grades:', error);
      alert('ডিফল্ট গ্রেড সেট করতে সমস্যা হয়েছে');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');
      const url = editingGrade
        ? `${process.env.NEXT_PUBLIC_API_URL}/grade-settings/${editingGrade.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/grade-settings`;
      
      const response = await fetch(url, {
        method: editingGrade ? 'PUT' : 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ ' + data.message);
        setShowModal(false);
        setEditingGrade(null);
        setFormData({ grade_name: '', min_percentage: '', max_percentage: '', grade_point: '', display_order: '' });
        fetchGrades();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      console.error('Error saving grade:', error);
      alert('গ্রেড সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (grade: GradeSetting) => {
    setEditingGrade(grade);
    setFormData({
      grade_name: grade.grade_name,
      min_percentage: grade.min_percentage,
      max_percentage: grade.max_percentage,
      grade_point: grade.grade_point || '',
      display_order: grade.display_order.toString()
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('এই গ্রেড মুছে ফেলবেন?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/grade-settings/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await response.json();
      if (data.success) {
        alert('✅ গ্রেড মুছে ফেলা হয়েছে');
        fetchGrades();
      } else {
        alert('❌ ' + data.message);
      }
    } catch (error) {
      console.error('Error deleting grade:', error);
      alert('গ্রেড মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          গ্রেড সেটিংস
        </h1>
        <p className="text-gray-600">আপনার মাদরাসার গ্রেডিং সিস্টেম পরিচালনা করুন</p>
      </div>

      {/* Quick Setup Buttons */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-3">দ্রুত সেটআপ</h2>
        <p className="text-sm text-gray-600 mb-4">প্রিসেট গ্রেডিং সিস্টেম ব্যবহার করুন:</p>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleSetDefaultGrades('general')}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            সাধারণ শিক্ষা (GPA)
          </button>
          <button
            onClick={() => handleSetDefaultGrades('aliya')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            আলিয়া মাদরাসা (GPA)
          </button>
          <button
            onClick={() => handleSetDefaultGrades('qawmi')}
            className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            কওমি মাদরাসা (আরবি)
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">বর্তমান গ্রেড সেটিংস</h2>
        <button
          onClick={() => {
            setEditingGrade(null);
            setFormData({ grade_name: '', min_percentage: '', max_percentage: '', grade_point: '', display_order: '' });
            setShowModal(true);
          }}
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2 font-medium"
        >
          <PlusIcon className="h-5 w-5" />
          নতুন গ্রেড যোগ করুন
        </button>
      </div>

      {/* Grades Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ক্রম
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                গ্রেডের নাম
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                শতাংশ রেঞ্জ
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                গ্রেড পয়েন্ট
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                অ্যাকশন
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {grades.map((grade) => (
              <tr key={grade.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {grade.display_order}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="text-sm font-semibold text-gray-900">{grade.grade_name}</span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {grade.min_percentage}% - {grade.max_percentage}%
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {grade.grade_point || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <button
                    onClick={() => handleEdit(grade)}
                    className="text-indigo-600 hover:text-indigo-900 mr-4"
                  >
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => handleDelete(grade.id)}
                    className="text-red-600 hover:text-red-900"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </td>
              </tr>
            ))}
            {grades.length === 0 && !loading && (
              <tr>
                <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                  কোন গ্রেড সেটিংস নেই। উপরে থেকে দ্রুত সেটআপ করুন অথবা নতুন গ্রেড যোগ করুন।
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingGrade ? 'গ্রেড সম্পাদনা করুন' : 'নতুন গ্রেড যোগ করুন'}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    গ্রেডের নাম *
                  </label>
                  <input
                    type="text"
                    value={formData.grade_name}
                    onChange={(e) => setFormData({ ...formData, grade_name: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="A+, A, ممتاز ইত্যাদি"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      সর্বনিম্ন % *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.min_percentage}
                      onChange={(e) => setFormData({ ...formData, min_percentage: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="80"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      সর্বোচ্চ % *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={formData.max_percentage}
                      onChange={(e) => setFormData({ ...formData, max_percentage: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="100"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    গ্রেড পয়েন্ট (ঐচ্ছিক)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.grade_point}
                    onChange={(e) => setFormData({ ...formData, grade_point: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="5.00"
                  />
                  <p className="text-xs text-gray-500 mt-1">GPA সিস্টেমের জন্য (যেমন: 5.00, 4.00)</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    প্রদর্শন ক্রম *
                  </label>
                  <input
                    type="number"
                    value={formData.display_order}
                    onChange={(e) => setFormData({ ...formData, display_order: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                    placeholder="1 (সর্বোচ্চ গ্রেডের জন্য)"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditingGrade(null);
                    setFormData({ grade_name: '', min_percentage: '', max_percentage: '', grade_point: '', display_order: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors flex items-center gap-2"
                >
                  <CheckIcon className="h-5 w-5" />
                  {editingGrade ? 'আপডেট করুন' : 'যোগ করুন'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Info Box */}
      <div className="mt-6 bg-yellow-50 rounded-lg p-4 border border-yellow-200">
        <h3 className="font-semibold text-yellow-900 mb-2">ℹ️ নির্দেশনা:</h3>
        <ul className="list-disc list-inside space-y-1 text-sm text-yellow-800">
          <li>দ্রুত সেটআপ করতে উপরের প্রিসেট বাটন ব্যবহার করুন</li>
          <li>কাস্টম গ্রেড তৈরি করতে &quot;নতুন গ্রেড যোগ করুন&quot; ক্লিক করুন</li>
          <li>প্রদর্শন ক্রম ১ = সর্বোচ্চ গ্রেড (যেমন A+), ২ = দ্বিতীয় সর্বোচ্চ (যেমন A)</li>
          <li>শতাংশ রেঞ্জ অবশ্যই একে অপরকে overlap করবে না</li>
          <li>GPA সিস্টেমে গ্রেড পয়েন্ট দিন, অন্যথায় ফাঁকা রাখুন</li>
        </ul>
      </div>

      {/* Grade Systems Examples */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">সাধারণ শিক্ষা</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>A+ = 80-100% (5.00)</li>
            <li>A = 70-79% (4.00)</li>
            <li>A- = 60-69% (3.50)</li>
            <li>B = 50-59% (3.00)</li>
            <li>C = 40-49% (2.00)</li>
            <li>D = 33-39% (1.00)</li>
            <li>F = 0-32% (0.00)</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">আলিয়া মাদরাসা</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>A+ = 80-100% (5.00)</li>
            <li>A = 70-79% (4.00)</li>
            <li>A- = 60-69% (3.50)</li>
            <li>B = 50-59% (3.00)</li>
            <li>C = 40-49% (2.00)</li>
            <li>D = 33-39% (1.00)</li>
            <li>F = 0-32% (0.00)</li>
          </ul>
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200">
          <h3 className="font-semibold text-gray-900 mb-2">কওমি মাদরাসা</h3>
          <ul className="text-sm text-gray-600 space-y-1">
            <li>ممتاز = 80-100%</li>
            <li>جيد جداً = 70-79%</li>
            <li>جيد = 60-69%</li>
            <li>مقبول = 50-59%</li>
            <li>راسب = 0-49%</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

