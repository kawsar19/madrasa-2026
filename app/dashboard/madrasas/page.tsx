'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { madrasaAPI } from '@/lib/api';
import { Madrasa } from '@/lib/types';
import { hasPermission } from '@/lib/permissions';
import { useRouter } from 'next/navigation';
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

export default function MadrasasPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [madrasas, setMadrasas] = useState<Madrasa[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showSMSBalanceModal, setShowSMSBalanceModal] = useState(false);
  const [selectedMadrasa, setSelectedMadrasa] = useState<Madrasa | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [smsBalanceData, setSmsBalanceData] = useState({
    balance: 0,
    action: 'set' as 'set' | 'add',
  });

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    principal_name: '',
    principal_email: '',
    principal_password: '',
    subscription_plan: 'basic' as 'basic' | 'premium' | 'enterprise',
    slug: '',
    custom_domain: '',
  });

  const [subscriptionData, setSubscriptionData] = useState({
    subscription_plan: 'basic' as 'basic' | 'premium' | 'enterprise',
    subscription_start_date: '',
    subscription_end_date: '',
  });

  const [extensionData, setExtensionData] = useState({
    extension_days: 30,
  });

  useEffect(() => {
    // Check if user has permission to access this page
    if (!hasPermission(user, 'manage_madrasas')) {
      router.push('/dashboard');
      return;
    }
    
    fetchMadrasas();
  }, [user, router]);

  const fetchMadrasas = async () => {
    try {
      setLoading(true);
      const response = await madrasaAPI.getAll();
      setMadrasas(response.data.data || []);
    } catch (error) {
      console.error('Error fetching madrasas:', error);
      setError('মাদরাসা তালিকা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      fetchMadrasas();
      return;
    }

    try {
      setLoading(true);
      const response = await madrasaAPI.search(searchQuery);
      setMadrasas(response.data.data || []);
    } catch (error) {
      console.error('Error searching madrasas:', error);
      setError('খোঁজার সময় সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      phone: '',
      email: '',
      website: '',
      principal_name: '',
      principal_email: '',
      principal_password: '',
      subscription_plan: 'basic',
    });
    setError('');
    setSuccess('');
  };

  const handleCreateMadrasa = () => {
    resetForm();
    setShowCreateModal(true);
  };

  const handleEditMadrasa = (madrasa: Madrasa) => {
    setFormData({
      name: madrasa.name,
      address: madrasa.address,
      phone: madrasa.phone,
      email: madrasa.email,
      website: madrasa.website || '',
      principal_name: madrasa.principal_name,
      principal_email: '',
      principal_password: '',
      subscription_plan: madrasa.subscription_plan,
      slug: madrasa.slug || '',
      custom_domain: madrasa.custom_domain || '',
    });
    setSelectedMadrasa(madrasa);
    setShowEditModal(true);
  };

  const handleDeleteMadrasa = (madrasa: Madrasa) => {
    setSelectedMadrasa(madrasa);
    setShowDeleteModal(true);
  };

  const handleViewMadrasa = (madrasa: Madrasa) => {
    setSelectedMadrasa(madrasa);
    // TODO: Navigate to madrasa details page
    console.log('View madrasa:', madrasa);
  };

  const handleSubscriptionUpdate = (madrasa: Madrasa) => {
    // Format dates for input fields (YYYY-MM-DD)
    const formatDateForInput = (dateString: string | null) => {
      if (!dateString) return '';
      const date = new Date(dateString);
      return date.toISOString().split('T')[0];
    };

    setSubscriptionData({
      subscription_plan: madrasa.subscription_plan,
      subscription_start_date: '', // We don't have start date in current data
      subscription_end_date: formatDateForInput(madrasa.subscription_expires_at || null),
    });
    setSelectedMadrasa(madrasa);
    setShowSubscriptionModal(true);
  };

  const handleSubmitCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Frontend validation: address must be at least 5 characters
    const trimmedAddressCreate = formData.address.trim();
    if (trimmedAddressCreate.length < 5) {
      setError('ঠিকানা কমপক্ষে ৫ অক্ষরের হতে হবে');
      setTimeout(() => setError(''), 5000);
      return;
    }

    try {
      // Convert Bengali digits to English digits in phone number
      const processedFormData = {
        ...formData,
        phone: convertBengaliToEnglishDigits(formData.phone)
      };

      const response = await madrasaAPI.create(processedFormData);
      setSuccess('মাদরাসা সফলভাবে তৈরি হয়েছে');
      setShowCreateModal(false);
      resetForm();
      fetchMadrasas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'মাদরাসা তৈরি করতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
  };

  // Function to convert Bengali digits to English digits
  const convertBengaliToEnglishDigits = (text: string) => {
    const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const englishDigits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
    
    let converted = text;
    bengaliDigits.forEach((bengali, index) => {
      converted = converted.replace(new RegExp(bengali, 'g'), englishDigits[index]);
    });
    return converted;
  };

  const handleSubmitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedMadrasa) return;

    // Frontend validation: address must be at least 5 characters
    const trimmedAddressEdit = formData.address.trim();
    if (trimmedAddressEdit.length < 5) {
      setError('ঠিকানা কমপক্ষে ৫ অক্ষরের হতে হবে');
      setTimeout(() => setError(''), 5000);
      return;
    }

    try {
      // Convert Bengali digits to English digits in phone number
      const processedFormData = {
        ...formData,
        phone: convertBengaliToEnglishDigits(formData.phone)
      };

      const response = await madrasaAPI.update(selectedMadrasa.id, processedFormData);
      setSuccess('মাদরাসা সফলভাবে আপডেট হয়েছে');
      setShowEditModal(false);
      resetForm();
      fetchMadrasas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'মাদরাসা আপডেট করতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSubmitDelete = async () => {
    if (!selectedMadrasa) return;

    try {
      await madrasaAPI.delete(selectedMadrasa.id);
      setSuccess('মাদরাসা সফলভাবে মুছে ফেলা হয়েছে');
      setShowDeleteModal(false);
      fetchMadrasas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'মাদরাসা মুছতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSubmitSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedMadrasa) return;

    try {
      // Use the correct API endpoint for subscription dates
      const response = await madrasaAPI.updateSubscriptionDates(selectedMadrasa.id, subscriptionData);
      setSuccess('সাবস্ক্রিপশন সফলভাবে আপডেট হয়েছে');
      setShowSubscriptionModal(false);
      fetchMadrasas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'সাবস্ক্রিপশন আপডেট করতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleExtendSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedMadrasa) return;

    try {
      const response = await madrasaAPI.extendSubscription(selectedMadrasa.id, extensionData.extension_days);
      setSuccess(`সাবস্ক্রিপশন ${extensionData.extension_days} দিন বাড়ানো হয়েছে`);
      setShowSubscriptionModal(false);
      fetchMadrasas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError(error.response?.data?.message || 'সাবস্ক্রিপশন বাড়াতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
  };

  const handleSMSBalanceUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!selectedMadrasa) return;

    try {
      const endpoint = smsBalanceData.action === 'set' ? '/sms-balance/set' : '/sms-balance/add';
      const payload = {
        madrasa_id: selectedMadrasa.id,
        [smsBalanceData.action === 'set' ? 'balance' : 'amount']: smsBalanceData.balance,
      };

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('SMS balance update failed');
      }

      const data = await response.json();
      
      // Update the selected madrasa with new balance
      if (selectedMadrasa && data.data) {
        setSelectedMadrasa({
          ...selectedMadrasa,
          sms_balance: data.data.sms_balance
        });
      }
      
      setSuccess(smsBalanceData.action === 'set' 
        ? 'SMS ব্যালেন্স সফলভাবে সেট করা হয়েছে' 
        : `${smsBalanceData.balance} SMS যোগ করা হয়েছে`
      );
      
      // Refresh the madrasas list
      await fetchMadrasas();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error: any) {
      setError('SMS ব্যালেন্স আপডেট করতে সমস্যা হয়েছে');
      setTimeout(() => setError(''), 5000);
    }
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
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">মাদরাসা ব্যবস্থাপনা</h1>
            <p className="mt-2 text-gray-600">
              সব মাদরাসার তালিকা এবং পরিচালনা
            </p>
          </div>
          <button
            onClick={handleCreateMadrasa}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            নতুন মাদরাসা
          </button>
        </div>

        {/* Search Bar */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="মাদরাসা খুঁজুন..."
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
            />
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
          </div>
          <button
            onClick={handleSearch}
            className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            খুঁজুন
          </button>
        </div>

        {/* Error/Success Messages */}
        {error && (
          <div className="mt-4 rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">{error}</h3>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mt-4 rounded-md bg-green-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-green-800">{success}</h3>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Madrasas Table */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <div className="px-4 py-5 sm:px-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900">
            মাদরাসা তালিকা
          </h3>
          <p className="mt-1 max-w-2xl text-sm text-gray-500">
            সব মাদরাসার বিস্তারিত তথ্য
          </p>
        </div>
        
        {madrasas.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">কোন মাদরাসা পাওয়া যায়নি</p>
            <button
              onClick={handleCreateMadrasa}
              className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <PlusIcon className="h-5 w-5 mr-2" />
              প্রথম মাদরাসা যোগ করুন
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-gray-200">
            {madrasas.map((madrasa) => (
              <li key={madrasa.id}>
                <div className="px-4 py-4 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center">
                        <h4 className="text-lg font-medium text-gray-900 truncate">
                          {madrasa.name}
                        </h4>
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          madrasa.is_active 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {madrasa.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                        <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          madrasa.subscription_plan === 'premium' 
                            ? 'bg-purple-100 text-purple-800'
                            : madrasa.subscription_plan === 'enterprise'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {madrasa.subscription_plan}
                        </span>
                        {madrasa.subscription_expires_at && (
                          <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            new Date(madrasa.subscription_expires_at) < new Date()
                              ? 'bg-red-100 text-red-800'
                              : new Date(madrasa.subscription_expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {new Date(madrasa.subscription_expires_at) < new Date() 
                              ? 'মেয়াদ শেষ' 
                              : new Date(madrasa.subscription_expires_at) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
                              ? 'শীঘ্রই শেষ'
                              : 'সক্রিয়'
                            }
                          </span>
                        )}
                      </div>
                      <div className="mt-2">
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">অধ্যক্ষ:</span> {madrasa.principal_name}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">ঠিকানা:</span> {madrasa.address}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">ফোন:</span> {madrasa.phone}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">ইমেইল:</span> {madrasa.email}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleViewMadrasa(madrasa)}
                        className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        title="বিস্তারিত দেখুন"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditMadrasa(madrasa)}
                        className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        title="সম্পাদনা করুন"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleSubscriptionUpdate(madrasa)}
                        className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-blue-700 bg-white hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                        title="সাবস্ক্রিপশন আপডেট"
                      >
                        <span className="text-xs font-bold">SUB</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedMadrasa(madrasa);
                          setSmsBalanceData({ balance: 0, action: 'add' });
                          setShowSMSBalanceModal(true);
                        }}
                        className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-green-700 bg-white hover:bg-green-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                        title="SMS ব্যালেন্স"
                      >
                        <span className="text-xs font-bold">SMS</span>
                      </button>
                      <button
                        onClick={() => handleDeleteMadrasa(madrasa)}
                        className="inline-flex items-center p-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-red-700 bg-white hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        title="মুছে ফেলুন"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Create Madrasa Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">নতুন মাদরাসা তৈরি করুন</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitCreate} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">মাদরাসার নাম *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">অধ্যক্ষের নাম *</label>
                  <input
                    type="text"
                    required
                    value={formData.principal_name}
                    onChange={(e) => setFormData({ ...formData, principal_name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">অধ্যক্ষের ইমেইল *</label>
                  <input
                    type="email"
                    required
                    value={formData.principal_email}
                    onChange={(e) => setFormData({ ...formData, principal_email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">অধ্যক্ষের পাসওয়ার্ড *</label>
                  <input
                    type="password"
                    required
                    value={formData.principal_password}
                    onChange={(e) => setFormData({ ...formData, principal_password: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ফোন নম্বর *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                    placeholder="০৩১-৭২১০০০ বা 031-721000"
                  />
                  {formData.phone && formData.phone !== convertBengaliToEnglishDigits(formData.phone) && (
                    <p className="mt-1 text-xs text-blue-600">
                      সংরক্ষিত হবে: {convertBengaliToEnglishDigits(formData.phone)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ইমেইল *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ওয়েবসাইট</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">সাবস্ক্রিপশন প্ল্যান</label>
                  <select
                    value={formData.subscription_plan}
                    onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value as any })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  >
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">ঠিকানা *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  তৈরি করুন
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  বাতিল
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Madrasa Modal */}
      {showEditModal && selectedMadrasa && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">মাদরাসা সম্পাদনা করুন</h3>
              <button
                onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmitEdit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">মাদরাসার নাম *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">অধ্যক্ষের নাম *</label>
                  <input
                    type="text"
                    required
                    value={formData.principal_name}
                    onChange={(e) => setFormData({ ...formData, principal_name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ফোন নম্বর *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                    placeholder="০৩১-৭২১০০০ বা 031-721000"
                  />
                  {formData.phone && formData.phone !== convertBengaliToEnglishDigits(formData.phone) && (
                    <p className="mt-1 text-xs text-blue-600">
                      সংরক্ষিত হবে: {convertBengaliToEnglishDigits(formData.phone)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ইমেইল *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">ওয়েবসাইট</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">সাবস্ক্রিপশন প্ল্যান</label>
                  <select
                    value={formData.subscription_plan}
                    onChange={(e) => setFormData({ ...formData, subscription_plan: e.target.value as any })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                  >
                    <option value="basic">Basic</option>
                    <option value="premium">Premium</option>
                    <option value="enterprise">Enterprise</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">ঠিকানা *</label>
                <textarea
                  required
                  rows={3}
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                />
              </div>

              {/* Landing Page Settings */}
              <div className="border-t-2 border-gray-200 pt-4 mt-4">
                <h4 className="text-md font-semibold text-gray-900 mb-3">🌐 Landing Page Settings</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Slug (URL)</label>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                      placeholder="my-madrasa"
                    />
                    <p className="text-xs text-gray-500 mt-1">URL: yourapp.com/{formData.slug || 'slug'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700">Custom Domain</label>
                    <input
                      type="text"
                      value={formData.custom_domain}
                      onChange={(e) => setFormData({ ...formData, custom_domain: e.target.value.toLowerCase() })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                      placeholder="www.madrasa.com"
                    />
                    <p className="text-xs text-gray-500 mt-1">ঐচ্ছিক: নিজস্ব domain</p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  আপডেট করুন
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  বাতিল
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteModal && selectedMadrasa && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3 text-center">
              <h3 className="text-lg font-medium text-gray-900 mb-4">মাদরাসা মুছে ফেলুন</h3>
              <p className="text-sm text-gray-500 mb-6">
                আপনি কি নিশ্চিত যে আপনি <strong>{selectedMadrasa.name}</strong> মাদরাসাটি মুছে ফেলতে চান?
                এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleSubmitDelete}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  মুছে ফেলুন
                </button>
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  বাতিল
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subscription Management Modal */}
      {showSubscriptionModal && selectedMadrasa && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-2xl shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">সাবস্ক্রিপশন ব্যবস্থাপনা</h3>
              <button
                onClick={() => setShowSubscriptionModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Madrasa Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">মাদরাসা তথ্য</h4>
                <p className="text-sm text-gray-600">
                  <strong>নাম:</strong> {selectedMadrasa.name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>বর্তমান প্ল্যান:</strong> {selectedMadrasa.subscription_plan}
                </p>
                {selectedMadrasa.subscription_expires_at && (
                  <p className="text-sm text-gray-600">
                    <strong>মেয়াদ শেষ:</strong> {new Date(selectedMadrasa.subscription_expires_at).toLocaleDateString('bn-BD')}
                  </p>
                )}
              </div>

              {/* Update Subscription */}
              <div className="border-t pt-6">
                <h4 className="font-medium text-gray-900 mb-4">সাবস্ক্রিপশন আপডেট</h4>
                <form onSubmit={handleSubmitSubscription} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">সাবস্ক্রিপশন প্ল্যান</label>
                      <select
                        value={subscriptionData.subscription_plan}
                        onChange={(e) => setSubscriptionData({ ...subscriptionData, subscription_plan: e.target.value as any })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                      >
                        <option value="basic">Basic</option>
                        <option value="premium">Premium</option>
                        <option value="enterprise">Enterprise</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">শুরু তারিখ</label>
                      <input
                        type="date"
                        value={subscriptionData.subscription_start_date}
                        onChange={(e) => setSubscriptionData({ ...subscriptionData, subscription_start_date: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">শেষ তারিখ</label>
                      <input
                        type="date"
                        value={subscriptionData.subscription_end_date}
                        onChange={(e) => setSubscriptionData({ ...subscriptionData, subscription_end_date: e.target.value })}
                        className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      আপডেট করুন
                    </button>
                  </div>
                </form>
              </div>

              {/* Extend Subscription */}
              <div className="border-t pt-6">
                <h4 className="font-medium text-gray-900 mb-4">সাবস্ক্রিপশন বাড়ান</h4>
                <form onSubmit={handleExtendSubscription} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">কত দিন বাড়াতে চান?</label>
                    <input
                      type="number"
                      min="1"
                      value={extensionData.extension_days}
                      onChange={(e) => setExtensionData({ ...extensionData, extension_days: parseInt(e.target.value) || 30 })}
                      className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm form-input"
                    />
                    <p className="mt-1 text-sm text-gray-500">
                      বর্তমান মেয়াদ শেষের তারিখ থেকে {extensionData.extension_days} দিন যোগ হবে
                    </p>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <button
                      type="submit"
                      className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                    >
                      {extensionData.extension_days} দিন বাড়ান
                    </button>
                  </div>
                </form>
              </div>

              {/* Close Button */}
              <div className="border-t pt-4">
                <button
                  type="button"
                  onClick={() => setShowSubscriptionModal(false)}
                  className="w-full bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SMS Balance Modal */}
      {showSMSBalanceModal && selectedMadrasa && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-full max-w-md shadow-lg rounded-md bg-white">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">SMS ব্যালেন্স ম্যানেজমেন্ট</h3>
              <button
                onClick={() => setShowSMSBalanceModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Madrasa Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-900 mb-2">মাদরাসা তথ্য</h4>
                <p className="text-sm text-gray-600">
                  <strong>নাম:</strong> {selectedMadrasa.name}
                </p>
                <p className="text-sm text-gray-600">
                  <strong>বর্তমান SMS ব্যালেন্স:</strong> {selectedMadrasa.sms_balance || 0}
                </p>
              </div>

              <form onSubmit={handleSMSBalanceUpdate} className="space-y-4">
                {/* Action Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">কি করতে চান?</label>
                  <div className="flex gap-4">
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="set"
                        checked={smsBalanceData.action === 'set'}
                        onChange={(e) => setSmsBalanceData({ ...smsBalanceData, action: 'set' })}
                        className="mr-2"
                      />
                      <span className="text-sm">সেট করুন (নতুন ব্যালেন্স)</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="radio"
                        value="add"
                        checked={smsBalanceData.action === 'add'}
                        onChange={(e) => setSmsBalanceData({ ...smsBalanceData, action: 'add' })}
                        className="mr-2"
                      />
                      <span className="text-sm">যোগ করুন (বৃদ্ধি)</span>
                    </label>
                  </div>
                </div>

                {/* Balance Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {smsBalanceData.action === 'set' ? 'নতুন ব্যালেন্স' : 'যোগ করার পরিমাণ'}
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={smsBalanceData.balance}
                    onChange={(e) => setSmsBalanceData({ ...smsBalanceData, balance: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="SMS সংখ্যা লিখুন"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    {smsBalanceData.action === 'set' 
                      ? 'এটি বর্তমান ব্যালেন্স প্রতিস্থাপন করবে'
                      : `নতুন ব্যালেন্স হবে: ${(selectedMadrasa.sms_balance || 0) + (smsBalanceData.balance || 0)}`
                    }
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowSMSBalanceModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
                  >
                    বাতিল
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                  >
                    {smsBalanceData.action === 'set' ? 'সেট করুন' : 'যোগ করুন'}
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
