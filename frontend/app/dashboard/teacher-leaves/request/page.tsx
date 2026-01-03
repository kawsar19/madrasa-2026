'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { teacherLeavesAPI } from '@/lib/api';
import { CalendarIcon, ClockIcon, DocumentTextIcon } from '@heroicons/react/24/outline';

export default function TeacherLeaveRequestPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    leave_type: 'casual',
    start_date: '',
    end_date: '',
    reason: ''
  });

  const leaveTypes = [
    { value: 'casual', label: 'নৈমিত্তিক ছুটি (Casual Leave)', color: 'bg-blue-100 text-blue-800' },
    { value: 'sick', label: 'অসুস্থতার ছুটি (Sick Leave)', color: 'bg-red-100 text-red-800' },
    { value: 'annual', label: 'বার্ষিক ছুটি (Annual Leave)', color: 'bg-green-100 text-green-800' },
    { value: 'emergency', label: 'জরুরি ছুটি (Emergency Leave)', color: 'bg-orange-100 text-orange-800' },
    { value: 'unpaid', label: 'বেতন ছাড়া ছুটি (Unpaid Leave)', color: 'bg-gray-100 text-gray-800' },
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const calculateDays = () => {
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.start_date || !formData.end_date || !formData.reason.trim()) {
      alert('সব ফিল্ড পূরণ করুন');
      return;
    }

    if (new Date(formData.start_date) > new Date(formData.end_date)) {
      alert('শুরুর তারিখ শেষের তারিখের পরে হতে পারবে না');
      return;
    }

    try {
      setLoading(true);
      await teacherLeavesAPI.create(formData);
      alert('✅ ছুটির আবেদন সফলভাবে জমা দেওয়া হয়েছে!');
      router.push('/dashboard/teacher-leaves/history');
    } catch (error: any) {
      console.error('Error submitting leave request:', error);
      alert(error.response?.data?.error || 'ছুটির আবেদন জমা দিতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const totalDays = calculateDays();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-8 py-6">
          <h1 className="text-3xl font-bold text-white mb-2">ছুটির আবেদন</h1>
          <p className="text-blue-100">নতুন ছুটির আবেদন জমা দিন</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-8">
          {/* Leave Type */}
          <div className="mb-6">
            <label className="block text-sm font-bold text-gray-700 mb-3">
              ছুটির ধরন <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {leaveTypes.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, leave_type: type.value }))}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    formData.leave_type === type.value
                      ? 'border-blue-600 bg-blue-50 shadow-md scale-105'
                      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                >
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2 ${type.color}`}>
                    {type.value.toUpperCase()}
                  </div>
                  <div className="text-sm font-medium text-gray-900">{type.label}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Start Date */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                <CalendarIcon className="w-5 h-5 inline mr-2 text-blue-600" />
                শুরুর তারিখ <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="start_date"
                value={formData.start_date}
                onChange={handleInputChange}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
              />
            </div>

            {/* End Date */}
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">
                <CalendarIcon className="w-5 h-5 inline mr-2 text-blue-600" />
                শেষের তারিখ <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="end_date"
                value={formData.end_date}
                onChange={handleInputChange}
                min={formData.start_date}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                required
              />
            </div>
          </div>

          {/* Total Days Display */}
          {totalDays > 0 && (
            <div className="mb-6 p-4 bg-blue-50 border-2 border-blue-200 rounded-lg flex items-center gap-3">
              <ClockIcon className="w-6 h-6 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 font-semibold">মোট ছুটির দিন</p>
                <p className="text-2xl font-bold text-blue-700">{totalDays} দিন</p>
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="mb-8">
            <label className="block text-sm font-bold text-gray-700 mb-2">
              <DocumentTextIcon className="w-5 h-5 inline mr-2 text-blue-600" />
              ছুটির কারণ <span className="text-red-500">*</span>
            </label>
            <textarea
              name="reason"
              value={formData.reason}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
              placeholder="আপনার ছুটির কারণ বিস্তারিত লিখুন..."
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              অক্ষর: {formData.reason.length}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-4 px-6 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  জমা দেওয়া হচ্ছে...
                </span>
              ) : (
                '✓ আবেদন জমা দিন'
              )}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 sm:flex-none bg-gray-200 text-gray-700 font-bold py-4 px-6 rounded-lg hover:bg-gray-300 transition-colors"
            >
              বাতিল
            </button>
          </div>
        </form>

        {/* Help Text */}
        <div className="bg-gray-50 px-8 py-4 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            <span className="font-semibold">নোট:</span> আপনার আবেদন প্রিন্সিপালের অনুমোদনের জন্য পাঠানো হবে। 
            আবেদনের স্ট্যাটাস ইতিহাস পাতায় দেখতে পারবেন।
          </p>
        </div>
      </div>
    </div>
  );
}

