'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { studentAPI, classAPI, smsAPI, smsTemplateAPI } from '@/lib/api';
import { Student, StudentStats, Class, SMSTemplate } from '@/lib/types';
import SMSBalanceDisplay from '@/components/SMSBalanceDisplay';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
  UserMinusIcon,
  EyeIcon,
  EnvelopeIcon,
  ArrowUpTrayIcon,
  DocumentArrowDownIcon,
  PhotoIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function StudentsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [showEnrollModal, setShowEnrollModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [filterClass, setFilterClass] = useState<number | ''>('');
  const [filterGender, setFilterGender] = useState<string>('');
  const [filterDistrict, setFilterDistrict] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalStudents, setTotalStudents] = useState(0);
  const [districts, setDistricts] = useState<string[]>([]);
  const limit = 10;

  // SMS state
  const [showSMSModal, setShowSMSModal] = useState(false);
  const [smsTemplates, setSmsTemplates] = useState<SMSTemplate[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [smsMessage, setSmsMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [sendingSMS, setSendingSMS] = useState(false);
  const [smsBalance, setSmsBalance] = useState<number>(0);

  // CSV Import state
  const [showCsvModal, setShowCsvModal] = useState(false);
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [importing, setImporting] = useState(false);
  
  // Profile picture upload state
  const [showProfileUploadModal, setShowProfileUploadModal] = useState(false);
  const [selectedStudentForUpload, setSelectedStudentForUpload] = useState<Student | null>(null);
  const [profilePictureFile, setProfilePictureFile] = useState<File | null>(null);
  const [uploadingProfile, setUploadingProfile] = useState(false);

  // Fetch students and stats
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [studentsResponse, statsResponse, classesResponse, balanceResponse] = await Promise.all([
        studentAPI.getAll({
          madrasaId: user?.madrasa_id,
          search: searchTerm || undefined,
          classId: filterClass || undefined,
          page: currentPage,
          limit: limit,
          gender: filterGender || undefined,
          district: filterDistrict || undefined,
        }),
        studentAPI.getStats(user?.madrasa_id),
        classAPI.getAll(),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/sms-balance?madrasa_id=${user?.madrasa_id}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).then(r => r.json()).catch(() => ({ data: { sms_balance: 0 } }))
      ]);

      if (studentsResponse.data.success) {
        // Handle both response structures:
        // 1. { data: { students: [...], pagination: {...} } }
        // 2. { data: [...], pagination: {...} }
        const responseData = studentsResponse.data.data;
        const studentsList = responseData?.students || responseData || [];
        setStudents(studentsList);
        
        // Handle pagination from both possible locations
        const pagination = responseData?.pagination || studentsResponse.data.pagination;
        if (pagination) {
          setTotalPages(pagination.pages);
          setTotalStudents(pagination.total);
        }
      }
      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
        // Extract districts from stats
        if (statsResponse.data.data?.by_district) {
          const districtList = statsResponse.data.data.by_district
            .map((item: { district: string }) => item.district)
            .filter((district: string) => district && district.trim() !== '');
          setDistricts(districtList);
        }
      }
      if (classesResponse.data.success) {
        setClasses(classesResponse.data.data || []);
      }

      // Set SMS balance
      if (balanceResponse?.data?.sms_balance !== undefined) {
        setSmsBalance(balanceResponse.data.sms_balance);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.madrasa_id, searchTerm, filterClass, filterGender, filterDistrict, currentPage, limit]);

  // Fetch SMS templates
  const fetchSMSTemplates = useCallback(async () => {
    try {
      const response = await smsTemplateAPI.getAll();
      if (response.data.success) {
        setSmsTemplates(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching SMS templates:', error);
    }
  }, []);

  useEffect(() => {
    fetchData();
    fetchSMSTemplates();
  }, [fetchData, fetchSMSTemplates]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterClass, filterGender, filterDistrict]);

  // Reset all filters
  const resetFilters = () => {
    setSearchTerm('');
    setFilterClass('');
    setFilterGender('');
    setFilterDistrict('');
    setCurrentPage(1);
  };

  // Filter students based on status
  const filteredStudents = students.filter(student => {
    if (filterStatus === 'active') return student.is_active;
    if (filterStatus === 'inactive') return !student.is_active;
    return true;
  });

  // Handle student actions
  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই শিক্ষার্থীকে মুছে ফেলতে চান?')) return;
    
    try {
      await studentAPI.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting student:', error);
      alert('শিক্ষার্থী মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  const handleActivate = async (id: number) => {
    try {
      await studentAPI.activate(id);
      fetchData();
    } catch (error) {
      console.error('Error activating student:', error);
      alert('শিক্ষার্থী সক্রিয় করতে সমস্যা হয়েছে');
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await studentAPI.deactivate(id);
      fetchData();
    } catch (error) {
      console.error('Error deactivating student:', error);
      alert('শিক্ষার্থী নিষ্ক্রিয় করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    setShowAddModal(true);
  };

  const handleView = (student: Student) => {
    // Navigate to student details page using Next.js router
    router.push(`/dashboard/students/${student.id}`);
  };

  // Handle student selection for SMS
  const handleSelectStudent = (studentId: number) => {
    setSelectedStudents(prev => 
      prev.includes(studentId) 
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAll = () => {
    if (selectedStudents.length === filteredStudents.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(filteredStudents.map(s => s.id));
    }
  };

  // Handle SMS sending
  const handleSendSMS = () => {
    if (selectedStudents.length === 0) {
      alert('অনুগ্রহ করে কমপক্ষে একজন শিক্ষার্থী নির্বাচন করুন');
      return;
    }

    // Check SMS balance
    if (smsBalance === 0) {
      alert('⚠️ SMS ব্যালেন্স শূন্য!\n\nঅনুগ্রহ করে SMS ব্যালেন্স রিচার্জ করুন। আপনার মাদরাসার অ্যাডমিনের সাথে যোগাযোগ করুন।');
      return;
    }

    if (smsBalance < selectedStudents.length) {
      alert(`⚠️ অপর্যাপ্ত SMS ব্যালেন্স!\n\nআপনার বর্তমান ব্যালেন্স: ${smsBalance}\nপ্রয়োজন: ${selectedStudents.length}\n\nঅনুগ্রহ করে SMS ব্যালেন্স রিচার্জ করুন।`);
      return;
    }

    setShowSMSModal(true);
  };

  const handleTemplateSelect = (templateId: number) => {
    const template = smsTemplates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setSmsMessage(template.content);
    }
  };

  const handleSendSMSSubmit = async () => {
    if (!smsMessage.trim()) {
      alert('অনুগ্রহ করে একটি বার্তা লিখুন');
      return;
    }

    try {
      setSendingSMS(true);
      const response = await smsAPI.sendToStudents({
        recipient_ids: selectedStudents,
        message: smsMessage,
        template_id: selectedTemplate || undefined
      });

      if (response.data.success) {
        const result = response.data.data;
        alert(`সফলভাবে ${result.success} জন শিক্ষার্থীর কাছে SMS পাঠানো হয়েছে!\n\nমোট: ${result.total}\nসফল: ${result.success}\nব্যর্থ: ${result.failed}`);
        setShowSMSModal(false);
        setSmsMessage('');
        setSelectedTemplate(null);
        setSelectedStudents([]);
      }
    } catch (error) {
      console.error('Error sending SMS:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'SMS পাঠাতে সমস্যা হয়েছে'
        : 'SMS পাঠাতে সমস্যা হয়েছে';
      alert(errorMessage);
    } finally {
      setSendingSMS(false);
    }
  };

  const handleEnroll = (student: Student) => {
    setSelectedStudent(student);
    setShowEnrollModal(true);
  };

  // Handle profile picture upload
  const handleUploadProfileClick = (student: Student) => {
    setSelectedStudentForUpload(student);
    setShowProfileUploadModal(true);
    setProfilePictureFile(null);
  };

  const handleProfileUpload = async () => {
    if (!profilePictureFile || !selectedStudentForUpload) return;

    try {
      setUploadingProfile(true);
      await studentAPI.uploadProfilePicture(selectedStudentForUpload.id, profilePictureFile);
      alert('✅ Profile picture সফলভাবে আপডেট হয়েছে!');
      setShowProfileUploadModal(false);
      setSelectedStudentForUpload(null);
      setProfilePictureFile(null);
      fetchData();
    } catch (error) {
      console.error('Error uploading profile picture:', error);
      alert('Profile picture আপলোড করতে সমস্যা হয়েছে');
    } finally {
      setUploadingProfile(false);
    }
  };

  // CSV Import handlers
  const handleDownloadTemplate = () => {
    window.open(
      `${process.env.NEXT_PUBLIC_API_URL}/students/csv/csv-template`,
      '_blank'
    );
  };

  const handleCsvImport = async () => {
    if (!csvFile) {
      alert('অনুগ্রহ করে একটি CSV file নির্বাচন করুন');
      return;
    }

    try {
      setImporting(true);
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('file', csvFile);

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/students/csv/import-csv`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();
      
      if (data.success) {
        const result = data.data;
        let message = `✅ CSV Import সফল হয়েছে!\n\n`;
        message += `মোট প্রক্রিয়া করা হয়েছে: ${result.total_processed}\n`;
        message += `সফলভাবে যুক্ত: ${result.success_count}\n`;
        message += `এড়িয়ে যাওয়া (Duplicate): ${result.skip_count}\n`;
        message += `ত্রুটি: ${result.error_count}\n`;

        if (result.errors && result.errors.length > 0) {
          message += `\n⚠️ প্রথম কিছু ত্রুটি:\n`;
          result.errors.slice(0, 3).forEach((err: any) => {
            message += `Row ${err.row}: ${err.error}\n`;
          });
        }

        alert(message);
        setShowCsvModal(false);
        setCsvFile(null);
        fetchData();
      } else {
        alert(data.message || 'CSV import করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error importing CSV:', error);
      alert('CSV import করতে সমস্যা হয়েছে');
    } finally {
      setImporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">শিক্ষার্থী ব্যবস্থাপনা</h1>
          <p className="text-gray-600 mt-2">শিক্ষার্থীদের তালিকা দেখুন এবং ব্যবস্থাপনা করুন</p>
        </div>
        <div className="flex gap-2">
          {selectedStudents.length > 0 && (
            <button
              onClick={handleSendSMS}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <EnvelopeIcon className="h-5 w-5" />
              SMS পাঠান ({selectedStudents.length})
            </button>
          )}
          <button
            onClick={() => setShowCsvModal(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <ArrowUpTrayIcon className="h-5 w-5" />
            <span>Import from CSV</span>
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 flex items-center space-x-2"
          >
            <PlusIcon className="h-5 w-5" />
            <span>নতুন শিক্ষার্থী</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
          {/* SMS Balance Display */}
          <SMSBalanceDisplay />
          
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <UserPlusIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">মোট শিক্ষার্থী</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_students}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <UserPlusIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">সক্রিয়</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active_students}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-red-100 rounded-lg">
                <UserMinusIcon className="h-6 w-6 text-red-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">নিষ্ক্রিয়</p>
                <p className="text-2xl font-bold text-gray-900">{stats.inactive_students}</p>
              </div>
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <UserPlusIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">ছেলে</p>
                <p className="text-2xl font-bold text-gray-900">{stats.male_students}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filter */}
      <div className="bg-white p-6 rounded-lg shadow">
        <div className="space-y-4">
          {/* Search Bar */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="শিক্ষার্থী খুঁজুন (নাম, ইমেইল, ফোন, পিতার নাম, গ্রাম, জেলা ইত্যাদি)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            </div>
            <button
              onClick={resetFilters}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-lg hover:bg-gray-200 focus:ring-2 focus:ring-indigo-500"
            >
              ফিল্টার রিসেট
            </button>
          </div>

          {/* Filter Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">অবস্থা</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="all">সব</option>
                <option value="active">সক্রিয়</option>
                <option value="inactive">নিষ্ক্রিয়</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">ক্লাস</label>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value === '' ? '' : parseInt(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">সব ক্লাস</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">লিঙ্গ</label>
              <select
                value={filterGender}
                onChange={(e) => setFilterGender(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">সব লিঙ্গ</option>
                <option value="male">পুরুষ</option>
                <option value="female">মহিলা</option>
                <option value="other">অন্যান্য</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">জেলা</label>
              <select
                value={filterDistrict}
                onChange={(e) => setFilterDistrict(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              >
                <option value="">সব জেলা</option>
                {districts.map((district) => (
                  <option key={district} value={district}>
                    {district}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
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
                  বয়স
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  লিঙ্গ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ক্লাস
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  অবস্থা
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  কর্ম
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => handleSelectStudent(student.id)}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="relative group">
                        {student.profile_picture ? (
                          <img
                            src={`${process.env.NEXT_PUBLIC_BACK_URL}/uploads/profiles/${student.profile_picture}`}
                            alt={student.name}
                            className="h-12 w-12 rounded-full object-cover border-2 border-indigo-300 shadow-sm"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              const parent = target.parentElement;
                              if (parent) {
                                const fallback = parent.querySelector('.fallback-avatar') as HTMLElement;
                                if (fallback) fallback.style.display = 'flex';
                              }
                            }}
                          />
                        ) : (
                          <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center border-2 border-indigo-300 shadow-sm">
                            <span className="text-base font-medium text-indigo-600">
                              {student.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <button
                          onClick={() => handleUploadProfileClick(student)}
                          className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 rounded-full flex items-center justify-center transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Profile picture আপডেট করুন"
                        >
                          <PhotoIcon className="h-5 w-5 text-white" />
                        </button>
                      </div>
                      <div className="ml-4">
                        <button
                          onClick={() => handleView(student)}
                          className="text-sm font-medium text-indigo-600 hover:text-indigo-900 hover:underline text-left"
                        >
                          {student.name}
                        </button>
                        {student.father_name && (
                          <div className="text-sm text-gray-500">পিতা: {student.father_name}</div>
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
                    {student.age || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {student.gender === 'male' ? 'ছেলে' : student.gender === 'female' ? 'মেয়ে' : student.gender || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {student.enrollments && student.enrollments.length > 0 ? (
                      <div className="space-y-1">
                        {student.enrollments.map((enrollment, index) => (
                          <span key={index} className="inline-flex px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full">
                            {enrollment.class?.name || enrollment.class_name || 'Unknown Class'}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">ভর্তি নেই</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      student.is_active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {student.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleView(student)}
                        className="text-indigo-600 hover:text-indigo-900"
                        title="দেখুন"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEdit(student)}
                        className="text-blue-600 hover:text-blue-900"
                        title="সম্পাদনা"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEnroll(student)}
                        className="text-green-600 hover:text-green-900"
                        title="ভর্তি করুন"
                      >
                        <UserPlusIcon className="h-4 w-4" />
                      </button>
                      {student.is_active ? (
                        <button
                          onClick={() => handleDeactivate(student.id)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="নিষ্ক্রিয় করুন"
                        >
                          <UserMinusIcon className="h-4 w-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleActivate(student.id)}
                          className="text-green-600 hover:text-green-900"
                          title="সক্রিয় করুন"
                        >
                          <UserPlusIcon className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="text-red-600 hover:text-red-900"
                        title="মুছে ফেলুন"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredStudents.length === 0 && (
          <div className="text-center py-12">
            <UserPlusIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">কোন শিক্ষার্থী নেই</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm || filterClass || filterGender || filterDistrict 
                ? 'আপনার অনুসন্ধান বা ফিল্টারের সাথে মিলে যাওয়া কোন শিক্ষার্থী নেই।' 
                : 'এখনই একটি নতুন শিক্ষার্থী যোগ করুন।'}
            </p>
            {!searchTerm && !filterClass && !filterGender && !filterDistrict && (
              <div className="mt-6">
                <button
                  onClick={() => setShowAddModal(true)}
                  className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  নতুন শিক্ষার্থী
                </button>
              </div>
            )}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
            <div className="flex-1 flex justify-between sm:hidden">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                পূর্ববর্তী
              </button>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                পরবর্তী
              </button>
            </div>
            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
              <div>
                <p className="text-sm text-gray-700">
                  <span className="font-medium">{(currentPage - 1) * limit + 1}</span> থেকে{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * limit, totalStudents)}
                  </span>{' '}
                  এর মধ্যে <span className="font-medium">{totalStudents}</span> টি ফলাফল
                </p>
              </div>
              <div>
                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                  <button
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    পূর্ববর্তী
                  </button>
                  
                  {/* Page Numbers */}
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          currentPage === pageNum
                            ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    পরবর্তী
                  </button>
                </nav>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Student Modal */}
      {showAddModal && (
        <StudentModal
          student={editingStudent}
          classes={classes}
          hasFilters={!!(searchTerm || filterClass || filterGender || filterDistrict || filterStatus !== 'all')}
          onClose={() => {
            setShowAddModal(false);
            setEditingStudent(null);
          }}
          onSuccess={async () => {
            await fetchData();
            setShowAddModal(false);
            setEditingStudent(null);
            // Ensure we're on the current page or reset to page 1
            setCurrentPage(prev => prev);
          }}
        />
      )}

      {/* View Student Modal */}
      {selectedStudent && !showEnrollModal && (
        <ViewStudentModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}

      {/* Enroll Student Modal */}
      {showEnrollModal && selectedStudent && (
        <EnrollStudentModal
          student={selectedStudent}
          classes={classes}
          onClose={() => {
            setShowEnrollModal(false);
            setSelectedStudent(null);
          }}
          onSuccess={() => {
            fetchData();
            setShowEnrollModal(false);
            setSelectedStudent(null);
          }}
        />
      )}

      {/* SMS Modal */}
      {showSMSModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">শিক্ষার্থীদের কাছে SMS পাঠান</h2>
              
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  নির্বাচিত শিক্ষার্থী: {selectedStudents.length} জন
                </p>
              </div>

              {/* Template Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  টেমপ্লেট নির্বাচন করুন (ঐচ্ছিক)
                </label>
                <select
                  value={selectedTemplate || ''}
                  onChange={(e) => e.target.value && handleTemplateSelect(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">-- টেমপ্লেট নির্বাচন করুন --</option>
                  {smsTemplates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} {template.category && `(${template.category})`}
                    </option>
                  ))}
                </select>
              </div>

              {/* Message Input */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  বার্তা <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  value={smsMessage}
                  onChange={(e) => setSmsMessage(e.target.value)}
                  placeholder="এখানে আপনার বার্তা লিখুন..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="mt-1 text-sm text-gray-500">
                  অক্ষর সংখ্যা: {smsMessage.length}
                </p>
              </div>

              {/* Variable Help */}
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600 font-medium mb-1">ভেরিয়েবল ব্যবহার করুন:</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <code className="bg-white px-2 py-1 rounded">{'{name}'}</code>
                  <code className="bg-white px-2 py-1 rounded">{'{class}'}</code>
                  <code className="bg-white px-2 py-1 rounded">{'{date}'}</code>
                  <code className="bg-white px-2 py-1 rounded">{'{madrasa}'}</code>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <button
                  onClick={() => {
                    setShowSMSModal(false);
                    setSmsMessage('');
                    setSelectedTemplate(null);
                  }}
                  disabled={sendingSMS}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
                >
                  বাতিল করুন
                </button>
                <button
                  onClick={handleSendSMSSubmit}
                  disabled={sendingSMS || !smsMessage.trim()}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {sendingSMS ? (
                    <>
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      পাঠানো হচ্ছে...
                    </>
                  ) : (
                    <>
                      <EnvelopeIcon className="h-5 w-5" />
                      SMS পাঠান
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSV Import Modal */}
      {showCsvModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full my-8 max-h-[90vh] overflow-y-auto">
            <div className="p-4 md:p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg md:text-2xl font-bold">CSV Import</h2>
                <button
                  onClick={() => {
                    setShowCsvModal(false);
                    setCsvFile(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Instructions */}
              <div className="mb-4 p-3 md:p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="font-semibold text-blue-900 mb-2 text-sm md:text-base">📋 নির্দেশনা:</h3>
                <ol className="list-decimal list-inside space-y-1 text-xs md:text-sm text-blue-800">
                  <li>Template download করুন</li>
                  <li>Excel/Sheets এ খুলুন</li>
                  <li>Sample data মুছে আপনার data পূরণ করুন</li>
                  <li>CSV format এ সংরক্ষণ করুন</li>
                  <li>File select করে Import করুন</li>
                </ol>
              </div>

              {/* Required & Optional Fields in Accordion Style */}
              <div className="mb-4 space-y-2">
                {/* Required Fields */}
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <h3 className="font-semibold text-yellow-900 mb-1 text-xs md:text-sm">⚠️ আবশ্যক: name, email, password</h3>
                </div>

                {/* Optional Fields */}
                <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-1 text-xs md:text-sm">ℹ️ ঐচ্ছিক:</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-1 text-xs text-gray-700">
                    <div>• phone</div>
                    <div>• age</div>
                    <div>• gender</div>
                    <div>• father_name</div>
                    <div>• mother_name</div>
                    <div>• village</div>
                    <div>• union</div>
                    <div>• upozilla</div>
                    <div>• district</div>
                  </div>
                </div>
              </div>

              {/* Template Download Button */}
              <div className="mb-4">
                <button
                  onClick={handleDownloadTemplate}
                  className="w-full flex items-center justify-center gap-2 bg-green-600 text-white px-3 md:px-4 py-2 md:py-3 rounded-lg hover:bg-green-700 transition-colors text-sm md:text-base font-medium"
                >
                  <DocumentArrowDownIcon className="h-5 w-5 md:h-6 md:w-6" />
                  Template Download
                </button>
              </div>

              {/* File Upload */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  CSV File নির্বাচন করুন
                </label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={(e) => setCsvFile(e.target.files?.[0] || null)}
                  className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-lg file:border-0
                    file:text-sm file:font-semibold
                    file:bg-indigo-50 file:text-indigo-700
                    hover:file:bg-indigo-100
                    cursor-pointer"
                />
                {csvFile && (
                  <p className="mt-2 text-sm text-green-600">
                    ✓ নির্বাচিত ফাইল: {csvFile.name}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 md:gap-3 pt-3 md:pt-4">
                <button
                  onClick={() => {
                    setShowCsvModal(false);
                    setCsvFile(null);
                  }}
                  disabled={importing}
                  className="px-3 md:px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 text-sm md:text-base"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleCsvImport}
                  disabled={importing || !csvFile}
                  className="px-3 md:px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm md:text-base"
                >
                  {importing ? (
                    <>
                      <svg className="animate-spin h-4 w-4 md:h-5 md:w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      <span className="hidden sm:inline">Import হচ্ছে...</span>
                      <span className="sm:hidden">...</span>
                    </>
                  ) : (
                    <>
                      <ArrowUpTrayIcon className="h-4 w-4 md:h-5 md:w-5" />
                      Import
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profile Picture Upload Modal */}
      {showProfileUploadModal && selectedStudentForUpload && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Profile Picture আপডেট করুন</h2>
                <button
                  onClick={() => {
                    setShowProfileUploadModal(false);
                    setSelectedStudentForUpload(null);
                    setProfilePictureFile(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              <div className="mb-4">
                <p className="text-sm text-gray-600 mb-2">
                  শিক্ষার্থী: <span className="font-semibold">{selectedStudentForUpload.name}</span>
                </p>
                {selectedStudentForUpload.profile_picture && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600 mb-2">বর্তমান Profile Picture:</p>
                    <img
                      src={`${process.env.NEXT_PUBLIC_BACK_URL}/uploads/profiles/${selectedStudentForUpload.profile_picture}`}
                      alt={selectedStudentForUpload.name}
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
                    setSelectedStudentForUpload(null);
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

// Student Modal Component
function StudentModal({ student, classes, hasFilters, onClose, onSuccess }: {
  student?: Student | null;
  classes: Class[];
  hasFilters?: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: student?.name || '',
    email: student?.email || '',
    password: '',
    phone: student?.phone || '',
    age: student?.age || '',
    gender: student?.gender || '',
    father_name: student?.father_name || '',
    mother_name: student?.mother_name || '',
    village: student?.village || '',
    union: student?.union || '',
    upozilla: student?.upozilla || '',
    district: student?.district || '',
    birth_certificate_number: student?.birth_certificate_number || '',
    class_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data: Record<string, string | number> = {
        name: formData.name.trim(),
        email: formData.email.trim(),
      };
      
      // Include password only if provided
      if (formData.password && formData.password.trim()) {
        data.password = formData.password.trim();
      } else if (!student) {
        alert('নতুন শিক্ষার্থীর জন্য পাসওয়ার্ড প্রয়োজন');
        setLoading(false);
        return;
      }
      
      // Include optional fields ONLY if they have actual values (not empty strings)
      if (formData.phone && formData.phone.trim()) {
        data.phone = formData.phone.trim();
      }
      if (formData.age) {
        const ageValue = typeof formData.age === 'string' ? formData.age.trim() : formData.age.toString();
        if (ageValue) {
          data.age = parseInt(ageValue);
        }
      }
      if (formData.gender && formData.gender.trim()) {
        data.gender = formData.gender.trim();
      }
      if (formData.father_name && formData.father_name.trim()) {
        data.father_name = formData.father_name.trim();
      }
      if (formData.mother_name && formData.mother_name.trim()) {
        data.mother_name = formData.mother_name.trim();
      }
      if (formData.village && formData.village.trim()) {
        data.village = formData.village.trim();
      }
      if (formData.union && formData.union.trim()) {
        data.union = formData.union.trim();
      }
      if (formData.upozilla && formData.upozilla.trim()) {
        data.upozilla = formData.upozilla.trim();
      }
      if (formData.district && formData.district.trim()) {
        data.district = formData.district.trim();
      }
      if (formData.birth_certificate_number && formData.birth_certificate_number.trim()) {
        data.birth_certificate_number = formData.birth_certificate_number.trim();
      }

      console.log('Submitting student data:', data); // Debug log

      if (student) {
        // For update, don't send password if it's empty
        const updateData = { ...data };
        if (!formData.password || !formData.password.trim()) {
          delete updateData.password;
        }
        console.log('Updating student with data:', updateData);
        const response = await studentAPI.update(student.id, updateData);
        console.log('Update response:', response);
        
        // Show success message with filter warning if needed
        const message = hasFilters 
          ? '✅ শিক্ষার্থীর তথ্য সফলভাবে আপডেট হয়েছে!\n\n💡 যদি তালিকায় দেখা না যায়, তাহলে "ফিল্টার রিসেট" বাটন click করে দেখুন।'
          : '✅ শিক্ষার্থীর তথ্য সফলভাবে আপডেট হয়েছে!';
        alert(message);
      } else {
        const createdStudent = await studentAPI.create(data);
        // If a class is selected, enroll the student in that class
        if (formData.class_id && createdStudent.data?.data?.id) {
          try {
            await studentAPI.enroll(createdStudent.data.data.id, parseInt(formData.class_id));
            alert('✅ শিক্ষার্থী সফলভাবে যোগ করা হয়েছে এবং ক্লাসে ভর্তি করা হয়েছে!');
          } catch (enrollError) {
            console.error('Error enrolling student in class:', enrollError);
            alert('✅ শিক্ষার্থী যোগ হয়েছে কিন্তু ক্লাসে ভর্তি করতে সমস্যা হয়েছে।');
          }
        } else {
          alert('✅ শিক্ষার্থী সফলভাবে যোগ করা হয়েছে!');
        }
      }
      onSuccess();
    } catch (error: unknown) {
      console.error('Error saving student:', error);
      const errorMessage = error instanceof Error && 'response' in error 
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message 
        : 'শিক্ষার্থী সংরক্ষণ করতে সমস্যা হয়েছে';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {student ? 'শিক্ষার্থী সম্পাদনা' : 'নতুন শিক্ষার্থী'}
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  নাম <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ইমেইল <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  পাসওয়ার্ড {!student && <span className="text-red-500">*</span>}
                  {student && <span className="text-sm text-gray-500"> (খালি রাখলে পরিবর্তন হবে না)</span>}
                </label>
                <input
                  type="password"
                  required={!student}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder={student ? 'নতুন পাসওয়ার্ড (optional)' : 'পাসওয়ার্ড লিখুন'}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ফোন <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  বয়স <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="যেমন: 10"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  লিঙ্গ <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">নির্বাচন করুন</option>
                  <option value="male">ছেলে</option>
                  <option value="female">মেয়ে</option>
                  <option value="other">অন্যান্য</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  পিতার নাম <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.father_name}
                  onChange={(e) => setFormData({ ...formData, father_name: e.target.value })}
                  placeholder="পিতার নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  মাতার নাম <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.mother_name}
                  onChange={(e) => setFormData({ ...formData, mother_name: e.target.value })}
                  placeholder="মাতার নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  গ্রাম <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                  placeholder="গ্রামের নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  ইউনিয়ন <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.union}
                  onChange={(e) => setFormData({ ...formData, union: e.target.value })}
                  placeholder="ইউনিয়নের নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  উপজেলা <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.upozilla}
                  onChange={(e) => setFormData({ ...formData, upozilla: e.target.value })}
                  placeholder="উপজেলার নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  জেলা <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                  placeholder="জেলার নাম"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">
                  জন্ম নিবন্ধন নম্বর <span className="text-gray-400 text-xs">(ঐচ্ছিক)</span>
                </label>
                <input
                  type="text"
                  value={formData.birth_certificate_number}
                  onChange={(e) => setFormData({ ...formData, birth_certificate_number: e.target.value })}
                  placeholder="জন্ম নিবন্ধন নম্বর"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              {!student && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">ক্লাস নির্বাচন করুন (ঐচ্ছিক)</label>
                  <select
                    value={formData.class_id}
                    onChange={(e) => setFormData({ ...formData, class_id: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">ক্লাস নির্বাচন করুন</option>
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name} {cls.teacher_name && `(${cls.teacher_name})`}
                      </option>
                    ))}
                  </select>
                  <p className="mt-1 text-sm text-gray-500">
                    নতুন শিক্ষার্থী যোগ করার সময় ক্লাসে ভর্তি করতে পারেন
                  </p>
                </div>
              )}
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'সংরক্ষণ হচ্ছে...' : 'সংরক্ষণ'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// View Student Modal Component
function ViewStudentModal({ student, onClose }: {
  student: Student;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">শিক্ষার্থী বিবরণ</h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="space-y-4">
            {/* Profile Picture */}
            <div className="flex justify-center mb-6">
              {student.profile_picture ? (
                <img
                  src={`${process.env.NEXT_PUBLIC_BACK_URL}/uploads/profiles/${student.profile_picture}`}
                  alt={student.name}
                  className="h-32 w-32 rounded-full object-cover border-4 border-indigo-200 shadow-lg"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      const fallback = parent.querySelector('.fallback-avatar-view') as HTMLElement;
                      if (fallback) fallback.style.display = 'flex';
                    }
                  }}
                />
              ) : null}
              <div className={`h-32 w-32 rounded-full bg-indigo-100 flex items-center justify-center border-4 border-indigo-200 shadow-lg ${student.profile_picture ? 'fallback-avatar-view hidden' : ''}`}>
                <span className="text-4xl font-medium text-indigo-600">
                  {student.name.charAt(0).toUpperCase()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">নাম</label>
                <p className="mt-1 text-sm text-gray-900">{student.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">ইমেইল</label>
                <p className="mt-1 text-sm text-gray-900">{student.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">ফোন</label>
                <p className="mt-1 text-sm text-gray-900">{student.phone || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">বয়স</label>
                <p className="mt-1 text-sm text-gray-900">{student.age || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">লিঙ্গ</label>
                <p className="mt-1 text-sm text-gray-900">
                  {student.gender === 'male' ? 'ছেলে' : student.gender === 'female' ? 'মেয়ে' : student.gender || '-'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">অবস্থা</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  student.is_active 
                    ? 'bg-green-100 text-green-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {student.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">পিতার নাম</label>
                <p className="mt-1 text-sm text-gray-900">{student.father_name || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">মাতার নাম</label>
                <p className="mt-1 text-sm text-gray-900">{student.mother_name || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">গ্রাম</label>
                <p className="mt-1 text-sm text-gray-900">{student.village || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">ইউনিয়ন</label>
                <p className="mt-1 text-sm text-gray-900">{student.union || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">উপজেলা</label>
                <p className="mt-1 text-sm text-gray-900">{student.upozilla || '-'}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">জেলা</label>
                <p className="mt-1 text-sm text-gray-900">{student.district || '-'}</p>
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700">জন্ম নিবন্ধন নম্বর</label>
                <p className="mt-1 text-sm text-gray-900">{student.birth_certificate_number || '-'}</p>
              </div>
              {student.enrollments && student.enrollments.length > 0 && (
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">ভর্তিকৃত ক্লাস</label>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {student.enrollments.map((enrollment, index) => (
                      <span key={index} className="inline-flex px-3 py-1 text-sm font-medium bg-blue-100 text-blue-800 rounded-full">
                        {enrollment.class?.name || enrollment.class_name || 'Unknown Class'}
                        {enrollment.enrolled_at && (
                          <span className="ml-2 text-xs text-blue-600">
                            ({new Date(enrollment.enrolled_at).toLocaleDateString('bn-BD')})
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              বন্ধ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Enroll Student Modal Component
function EnrollStudentModal({ student, classes, onClose, onSuccess }: {
  student: Student;
  classes: Class[];
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId) return;

    setLoading(true);
    try {
      await studentAPI.enroll(student.id, parseInt(selectedClassId));
      onSuccess();
    } catch (error: unknown) {
      console.error('Error enrolling student:', error);
      const errorMessage = error instanceof Error && 'response' in error 
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message 
        : 'শিক্ষার্থী ভর্তি করতে সমস্যা হয়েছে';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
        <div className="mt-3">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-medium text-gray-900">
              {student.name} - ক্লাসে ভর্তি
            </h3>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <span className="sr-only">Close</span>
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">ক্লাস নির্বাচন করুন</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">ক্লাস নির্বাচন করুন</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>
                    {cls.name} {cls.teacher_name && `(${cls.teacher_name})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                বাতিল
              </button>
              <button
                type="submit"
                disabled={loading || !selectedClassId}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {loading ? 'ভর্তি হচ্ছে...' : 'ভর্তি করুন'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
