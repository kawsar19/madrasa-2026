'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { donorAPI, smsAPI, smsTemplateAPI } from '@/lib/api';
import { Donor, DonorStats, DonationHistory, DonorDonationStats, SMSTemplate } from '@/lib/types';
import SMSBalanceDisplay from '@/components/SMSBalanceDisplay';
import {
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon,
  UserPlusIcon,
  UserMinusIcon,
  BanknotesIcon,
  ClockIcon,
  EnvelopeIcon,
} from '@heroicons/react/24/outline';

export default function DonorsPage() {
  const { user } = useAuth();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [stats, setStats] = useState<DonorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingDonor, setEditingDonor] = useState<Donor | null>(null);
  const [selectedDonor, setSelectedDonor] = useState<Donor | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDonors, setTotalDonors] = useState(0);
  const limit = 10;

  // Donation History state
  const [donationHistory, setDonationHistory] = useState<DonationHistory[]>([]);
  const [donationStats, setDonationStats] = useState<DonorDonationStats | null>(null);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showAddDonationModal, setShowAddDonationModal] = useState(false);
  const [selectedDonorForHistory, setSelectedDonorForHistory] = useState<Donor | null>(null);

  // SMS state
  const [showSMSModal, setShowSMSModal] = useState(false);
  const [smsTemplates, setSmsTemplates] = useState<SMSTemplate[]>([]);
  const [selectedDonors, setSelectedDonors] = useState<number[]>([]);
  const [smsMessage, setSmsMessage] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<number | null>(null);
  const [sendingSMS, setSendingSMS] = useState(false);
  const [smsBalance, setSmsBalance] = useState<number>(0);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    donation_amount: '',
    donation_date: '',
    notes: '',
  });

  // Donation form state
  const [donationFormData, setDonationFormData] = useState({
    amount: '',
    donation_date: new Date().toISOString().split('T')[0],
    payment_method: '',
    receipt_number: '',
    notes: '',
  });

  // Fetch donors and stats
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [donorsResponse, statsResponse, balanceResponse] = await Promise.all([
        donorAPI.getAll({
          madrasaId: user?.madrasa_id,
          search: searchTerm || undefined,
          page: currentPage,
          limit: limit,
        }),
        donorAPI.getStats(user?.madrasa_id),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/sms-balance?madrasa_id=${user?.madrasa_id}`, {
          headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
        }).then(r => r.json()).catch(() => ({ data: { sms_balance: 0 } }))
      ]);

      if (donorsResponse.data.success) {
        setDonors(donorsResponse.data.data || []);
        if (donorsResponse.data.pagination) {
          setTotalPages(donorsResponse.data.pagination.totalPages);
          setTotalDonors(donorsResponse.data.pagination.total);
        }
      }
      if (statsResponse.data.success) {
        setStats(statsResponse.data.data);
      }

      // Set SMS balance
      if (balanceResponse?.data?.sms_balance !== undefined) {
        setSmsBalance(balanceResponse.data.sms_balance);
      }
    } catch (error) {
      console.error('Error fetching donors:', error);
    } finally {
      setLoading(false);
    }
  }, [user?.madrasa_id, searchTerm, currentPage, limit]);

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

  // Reset page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Filter donors based on status
  const filteredDonors = donors.filter(donor => {
    if (filterStatus === 'active') return donor.is_active;
    if (filterStatus === 'inactive') return !donor.is_active;
    return true;
  });

  // Handle donor actions
  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই দাতাকে মুছে ফেলতে চান?')) return;
    
    try {
      await donorAPI.delete(id);
      fetchData();
    } catch (error) {
      console.error('Error deleting donor:', error);
      alert('দাতা মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  const handleActivate = async (id: number) => {
    try {
      await donorAPI.activate(id);
      fetchData();
    } catch (error) {
      console.error('Error activating donor:', error);
      alert('দাতা সক্রিয় করতে সমস্যা হয়েছে');
    }
  };

  const handleDeactivate = async (id: number) => {
    try {
      await donorAPI.deactivate(id);
      fetchData();
    } catch (error) {
      console.error('Error deactivating donor:', error);
      alert('দাতা নিষ্ক্রিয় করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (donor: Donor) => {
    setEditingDonor(donor);
    setFormData({
      name: donor.name,
      phone: donor.phone || '',
      email: donor.email || '',
      address: donor.address || '',
      donation_amount: donor.donation_amount.toString(),
      donation_date: donor.donation_date ? donor.donation_date.split('T')[0] : '',
      notes: donor.notes || '',
    });
    setShowAddModal(true);
  };

  const handleView = (donor: Donor) => {
    setSelectedDonor(donor);
  };

  // Handle donor selection for SMS
  const handleSelectDonor = (donorId: number) => {
    setSelectedDonors(prev => 
      prev.includes(donorId) 
        ? prev.filter(id => id !== donorId)
        : [...prev, donorId]
    );
  };

  const handleSelectAll = () => {
    if (selectedDonors.length === filteredDonors.length) {
      setSelectedDonors([]);
    } else {
      setSelectedDonors(filteredDonors.map(d => d.id));
    }
  };

  // Handle SMS sending
  const handleSendSMS = () => {
    if (selectedDonors.length === 0) {
      alert('অনুগ্রহ করে কমপক্ষে একজন দাতা নির্বাচন করুন');
      return;
    }

    // Check SMS balance
    if (smsBalance === 0) {
      alert('⚠️ SMS ব্যালেন্স শূন্য!\n\nঅনুগ্রহ করে SMS ব্যালেন্স রিচার্জ করুন। আপনার মাদরাসার অ্যাডমিনের সাথে যোগাযোগ করুন।');
      return;
    }

    if (smsBalance < selectedDonors.length) {
      alert(`⚠️ অপর্যাপ্ত SMS ব্যালেন্স!\n\nআপনার বর্তমান ব্যালেন্স: ${smsBalance}\nপ্রয়োজন: ${selectedDonors.length}\n\nঅনুগ্রহ করে SMS ব্যালেন্স রিচার্জ করুন।`);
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
      const response = await smsAPI.sendToDonors({
        recipient_ids: selectedDonors,
        message: smsMessage,
        template_id: selectedTemplate || undefined
      });

      if (response.data.success) {
        const result = response.data.data;
        alert(`সফলভাবে ${result.success} জন দাতার কাছে SMS পাঠানো হয়েছে!\n\nমোট: ${result.total}\nসফল: ${result.success}\nব্যর্থ: ${result.failed}`);
        setShowSMSModal(false);
        setSmsMessage('');
        setSelectedTemplate(null);
        setSelectedDonors([]);
      }
    } catch (error: unknown) {
      console.error('Error sending SMS:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'SMS পাঠাতে সমস্যা হয়েছে'
        : 'SMS পাঠাতে সমস্যা হয়েছে';
      alert(errorMessage);
    } finally {
      setSendingSMS(false);
    }
  };

  // View donation history
  const handleViewHistory = async (donor: Donor) => {
    setSelectedDonorForHistory(donor);
    setShowHistoryModal(true);
    
    try {
      const [historyResponse, statsResponse] = await Promise.all([
        donorAPI.getDonations(donor.id),
        donorAPI.getDonationStats(donor.id)
      ]);

      if (historyResponse.data.success) {
        setDonationHistory(historyResponse.data.data || []);
      }
      if (statsResponse.data.success) {
        setDonationStats(statsResponse.data.data);
      }
    } catch (error) {
      console.error('Error fetching donation history:', error);
    }
  };

  // Add new donation
  const handleAddDonation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDonorForHistory) return;

    try {
      const donationData: {
        amount: number;
        donation_date?: string;
        payment_method?: string;
        receipt_number?: string;
        notes?: string;
      } = {
        amount: parseFloat(donationFormData.amount),
      };

      if (donationFormData.donation_date) {
        donationData.donation_date = donationFormData.donation_date;
      }
      if (donationFormData.payment_method && donationFormData.payment_method.trim()) {
        donationData.payment_method = donationFormData.payment_method.trim();
      }
      if (donationFormData.receipt_number && donationFormData.receipt_number.trim()) {
        donationData.receipt_number = donationFormData.receipt_number.trim();
      }
      if (donationFormData.notes && donationFormData.notes.trim()) {
        donationData.notes = donationFormData.notes.trim();
      }

      await donorAPI.addDonation(selectedDonorForHistory.id, donationData);
      
      // Refresh donation history
      handleViewHistory(selectedDonorForHistory);
      // Refresh main donor list to update totals
      fetchData();
      
      // Reset form
      setDonationFormData({
        amount: '',
        donation_date: new Date().toISOString().split('T')[0],
        payment_method: '',
        receipt_number: '',
        notes: '',
      });
      setShowAddDonationModal(false);
    } catch (error: unknown) {
      console.error('Error adding donation:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'দান যোগ করতে সমস্যা হয়েছে'
        : 'দান যোগ করতে সমস্যা হয়েছে';
      alert(errorMessage);
    }
  };

  // Delete donation
  const handleDeleteDonation = async (donationId: number) => {
    if (!confirm('আপনি কি এই দানটি মুছে ফেলতে চান?')) return;
    
    try {
      await donorAPI.deleteDonation(donationId);
      
      // Refresh donation history
      if (selectedDonorForHistory) {
        handleViewHistory(selectedDonorForHistory);
        fetchData(); // Refresh totals
      }
    } catch (error) {
      console.error('Error deleting donation:', error);
      alert('দান মুছে ফেলতে সমস্যা হয়েছে');
    }
  };

  // Handle form submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const donorData: {
        name: string;
        madrasa_id?: number;
        phone?: string;
        email?: string;
        address?: string;
        donation_amount?: number;
        donation_date?: string;
        notes?: string;
      } = {
        name: formData.name,
        madrasa_id: user?.madrasa_id,
      };

      // Only add optional fields if they have values
      if (formData.phone && formData.phone.trim()) {
        donorData.phone = formData.phone.trim();
      }
      if (formData.email && formData.email.trim()) {
        donorData.email = formData.email.trim();
      }
      if (formData.address && formData.address.trim()) {
        donorData.address = formData.address.trim();
      }
      if (formData.donation_amount && formData.donation_amount.trim()) {
        donorData.donation_amount = parseFloat(formData.donation_amount);
      }
      if (formData.donation_date && formData.donation_date.trim()) {
        donorData.donation_date = formData.donation_date;
      }
      if (formData.notes && formData.notes.trim()) {
        donorData.notes = formData.notes.trim();
      }

      if (editingDonor) {
        await donorAPI.update(editingDonor.id, donorData);
      } else {
        await donorAPI.create(donorData);
      }
      
      fetchData();
      handleCloseModal();
    } catch (error: unknown) {
      console.error('Error saving donor:', error);
      const errorMessage = error && typeof error === 'object' && 'response' in error
        ? (error as { response?: { data?: { message?: string } } }).response?.data?.message || 'দাতা সংরক্ষণ করতে সমস্যা হয়েছে'
        : 'দাতা সংরক্ষণ করতে সমস্যা হয়েছে';
      alert(errorMessage);
    }
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingDonor(null);
    setFormData({
      name: '',
      phone: '',
      email: '',
      address: '',
      donation_amount: '',
      donation_date: '',
      notes: '',
    });
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('bn-BD', {
      style: 'currency',
      currency: 'BDT',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('bn-BD');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">লোড হচ্ছে...</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">দাতা ব্যবস্থাপনা</h1>
        <div className="flex gap-2">
          {selectedDonors.length > 0 && (
            <button
              onClick={handleSendSMS}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              <EnvelopeIcon className="h-5 w-5" />
              SMS পাঠান ({selectedDonors.length})
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <PlusIcon className="h-5 w-5" />
            নতুন দাতা যোগ করুন
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* SMS Balance Display */}
          <SMSBalanceDisplay />
          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">মোট দাতা</p>
                <p className="text-3xl font-bold text-gray-900">{stats.total_donors}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <UserPlusIcon className="h-8 w-8 text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">মোট দান</p>
                <p className="text-3xl font-bold text-green-600">
                  {formatCurrency(stats.total_donations)}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <BanknotesIcon className="h-8 w-8 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">গড় দান</p>
                <p className="text-3xl font-bold text-purple-600">
                  {formatCurrency(stats.average_donation)}
                </p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <BanknotesIcon className="h-8 w-8 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow-md border border-gray-200">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="নাম, ফোন বা ইমেইল দিয়ে খুঁজুন..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as 'all' | 'active' | 'inactive')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">সকল দাতা</option>
            <option value="active">সক্রিয় দাতা</option>
            <option value="inactive">নিষ্ক্রিয় দাতা</option>
          </select>
        </div>
      </div>

      {/* Donors Table */}
      <div className="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={selectedDonors.length === filteredDonors.length && filteredDonors.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  নাম
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  যোগাযোগ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  দান পরিমাণ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  তারিখ
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  অবস্থা
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  কার্যক্রম
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredDonors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-gray-500">
                    কোন দাতা পাওয়া যায়নি
                  </td>
                </tr>
              ) : (
                filteredDonors.map((donor) => (
                  <tr key={donor.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedDonors.includes(donor.id)}
                        onChange={() => handleSelectDonor(donor.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{donor.name}</div>
                      {donor.address && (
                        <div className="text-sm text-gray-500">{donor.address}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donor.phone || 'N/A'}</div>
                      <div className="text-sm text-gray-500">{donor.email || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-semibold text-green-600">
                        {formatCurrency(donor.donation_amount)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{formatDate(donor.donation_date)}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          donor.is_active
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {donor.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleViewHistory(donor)}
                          className="text-purple-600 hover:text-purple-900"
                          title="দান ইতিহাস দেখুন"
                        >
                          <ClockIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleView(donor)}
                          className="text-blue-600 hover:text-blue-900"
                          title="বিস্তারিত দেখুন"
                        >
                          <EyeIcon className="h-5 w-5" />
                        </button>
                        <button
                          onClick={() => handleEdit(donor)}
                          className="text-yellow-600 hover:text-yellow-900"
                          title="সম্পাদনা করুন"
                        >
                          <PencilIcon className="h-5 w-5" />
                        </button>
                        {donor.is_active ? (
                          <button
                            onClick={() => handleDeactivate(donor.id)}
                            className="text-orange-600 hover:text-orange-900"
                            title="নিষ্ক্রিয় করুন"
                          >
                            <UserMinusIcon className="h-5 w-5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleActivate(donor.id)}
                            className="text-green-600 hover:text-green-900"
                            title="সক্রিয় করুন"
                          >
                            <UserPlusIcon className="h-5 w-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(donor.id)}
                          className="text-red-600 hover:text-red-900"
                          title="মুছে ফেলুন"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
            <div className="text-sm text-gray-700">
              মোট {totalDonors} টি দাতার মধ্যে {((currentPage - 1) * limit) + 1} থেকে{' '}
              {Math.min(currentPage * limit, totalDonors)} দেখাচ্ছে
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
              >
                পূর্ববর্তী
              </button>
              <span className="px-4 py-2 text-sm text-gray-700">
                পৃষ্ঠা {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-100"
              >
                পরবর্তী
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">
                {editingDonor ? 'দাতা সম্পাদনা করুন' : 'নতুন দাতা যোগ করুন'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      নাম <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ফোন নম্বর
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ইমেইল
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      দান পরিমাণ (টাকা)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.donation_amount}
                      onChange={(e) => setFormData({ ...formData, donation_amount: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      দানের তারিখ
                    </label>
                    <input
                      type="date"
                      value={formData.donation_date}
                      onChange={(e) => setFormData({ ...formData, donation_date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      ঠিকানা
                    </label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      নোট
                    </label>
                    <textarea
                      rows={3}
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    {editingDonor ? 'আপডেট করুন' : 'সংরক্ষণ করুন'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedDonor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">দাতার বিস্তারিত</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">নাম</p>
                    <p className="font-medium">{selectedDonor.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">ফোন</p>
                    <p className="font-medium">{selectedDonor.phone || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">ইমেইল</p>
                    <p className="font-medium">{selectedDonor.email || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">দান পরিমাণ</p>
                    <p className="font-medium text-green-600">
                      {formatCurrency(selectedDonor.donation_amount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">দানের তারিখ</p>
                    <p className="font-medium">{formatDate(selectedDonor.donation_date)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">অবস্থা</p>
                    <span
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        selectedDonor.is_active
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {selectedDonor.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </div>
                  <div className="col-span-2">
                    <p className="text-sm text-gray-600">ঠিকানা</p>
                    <p className="font-medium">{selectedDonor.address || 'N/A'}</p>
                  </div>
                  {selectedDonor.notes && (
                    <div className="col-span-2">
                      <p className="text-sm text-gray-600">নোট</p>
                      <p className="font-medium">{selectedDonor.notes}</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">যুক্ত হয়েছে</p>
                    <p className="font-medium">{formatDate(selectedDonor.created_at)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">সর্বশেষ আপডেট</p>
                    <p className="font-medium">{formatDate(selectedDonor.updated_at)}</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6">
                <button
                  onClick={() => setSelectedDonor(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  বন্ধ করুন
                </button>
                <button
                  onClick={() => {
                    handleEdit(selectedDonor);
                    setSelectedDonor(null);
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  সম্পাদনা করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Donation History Modal */}
      {showHistoryModal && selectedDonorForHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold">
                  {selectedDonorForHistory.name} - দান ইতিহাস
                </h2>
                <button
                  onClick={() => {
                    setShowHistoryModal(false);
                    setSelectedDonorForHistory(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              {/* Donation Stats */}
              {donationStats && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">মোট দান সংখ্যা</p>
                    <p className="text-2xl font-bold text-blue-600">{donationStats.total_donations}</p>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">মোট পরিমাণ</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(donationStats.total_amount)}
                    </p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">গড় পরিমাণ</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(donationStats.average_amount)}
                    </p>
                  </div>
                  <div className="bg-orange-50 p-4 rounded-lg">
                    <p className="text-sm text-gray-600">সর্বশেষ দান</p>
                    <p className="text-lg font-bold text-orange-600">
                      {formatCurrency(donationStats.last_donation_amount)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(donationStats.last_donation_date)}
                    </p>
                  </div>
                </div>
              )}

              <button
                onClick={() => setShowAddDonationModal(true)}
                className="mb-4 flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                <PlusIcon className="h-5 w-5" />
                নতুন দান যোগ করুন
              </button>

              {/* Donation History Table */}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        তারিখ
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        পরিমাণ
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        পেমেন্ট পদ্ধতি
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        রসিদ নম্বর
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                        নোট
                      </th>
                      <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                        কার্যক্রম
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {donationHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                          কোন দান পাওয়া যায়নি
                        </td>
                      </tr>
                    ) : (
                      donationHistory.map((donation) => (
                        <tr key={donation.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm">
                            {formatDate(donation.donation_date)}
                          </td>
                          <td className="px-4 py-3 text-sm font-semibold text-green-600">
                            {formatCurrency(donation.amount)}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {donation.payment_method || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {donation.receipt_number || 'N/A'}
                          </td>
                          <td className="px-4 py-3 text-sm">
                            {donation.notes || '-'}
                          </td>
                          <td className="px-4 py-3 text-right text-sm">
                            <button
                              onClick={() => handleDeleteDonation(donation.id)}
                              className="text-red-600 hover:text-red-900"
                              title="মুছে ফেলুন"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end pt-6">
                <button
                  onClick={() => {
                    setShowHistoryModal(false);
                    setSelectedDonorForHistory(null);
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  বন্ধ করুন
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Donation Modal */}
      {showAddDonationModal && selectedDonorForHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">নতুন দান যোগ করুন</h2>
              
              <form onSubmit={handleAddDonation} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    পরিমাণ (টাকা) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={donationFormData.amount}
                    onChange={(e) => setDonationFormData({ ...donationFormData, amount: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    তারিখ <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={donationFormData.donation_date}
                    onChange={(e) => setDonationFormData({ ...donationFormData, donation_date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    পেমেন্ট পদ্ধতি
                  </label>
                  <select
                    value={donationFormData.payment_method}
                    onChange={(e) => setDonationFormData({ ...donationFormData, payment_method: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">নির্বাচন করুন</option>
                    <option value="cash">নগদ</option>
                    <option value="bank">ব্যাংক ট্রান্সফার</option>
                    <option value="bkash">বিকাশ</option>
                    <option value="nagad">নগদ</option>
                    <option value="rocket">রকেট</option>
                    <option value="check">চেক</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    রসিদ নম্বর
                  </label>
                  <input
                    type="text"
                    value={donationFormData.receipt_number}
                    onChange={(e) => setDonationFormData({ ...donationFormData, receipt_number: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    নোট
                  </label>
                  <textarea
                    rows={3}
                    value={donationFormData.notes}
                    onChange={(e) => setDonationFormData({ ...donationFormData, notes: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddDonationModal(false);
                      setDonationFormData({
                        amount: '',
                        donation_date: new Date().toISOString().split('T')[0],
                        payment_method: '',
                        receipt_number: '',
                        notes: '',
                      });
                    }}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    বাতিল করুন
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    সংরক্ষণ করুন
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SMS Modal */}
      {showSMSModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4">দাতাদের কাছে SMS পাঠান</h2>
              
              <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  নির্বাচিত দাতা: {selectedDonors.length} জন
                </p>
              </div>

              {/* Template Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  টেমপ্লেট নির্বাচন করুন (ঐচ্ছিক)
                </label>
                {(() => {
                  const donationTemplates = smsTemplates.filter(template => {
                    const category = template.category?.toLowerCase() || '';
                    const name = template.name?.toLowerCase() || '';
                    const content = template.content?.toLowerCase() || '';
                    
                    // Debug: Log all templates
                    console.log('Template:', { 
                      id: template.id,
                      name: template.name, 
                      category: template.category, 
                      content: template.content 
                    });
                    
                    // Improved filtering logic
                    return (
                      // Category matches
                      category === 'donation' || 
                      category === 'donor' ||
                      category === 'দান' ||
                      category === 'দাতা' ||
                      category === 'general' ||
                      category === 'সাধারণ' ||
                      !template.category ||
                      
                      // Name contains keywords
                      name.includes('donation') ||
                      name.includes('donor') ||
                      name.includes('দান') ||
                      name.includes('দাতা') ||
                      
                      // Content contains keywords
                      content.includes('donation') ||
                      content.includes('donor') ||
                      content.includes('দান') ||
                      content.includes('দাতা') ||
                      content.includes('donate') ||
                      content.includes('contribute')
                    );
                  });

                  if (donationTemplates.length === 0) {
                    return (
                      <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                        <p className="text-sm text-yellow-800">
                          📝 কোন donation related SMS টেমপ্লেট পাওয়া যায়নি।
                          আপনি সরাসরি বার্তা লিখতে পারেন বা SMS টেমপ্লেট পেজ থেকে নতুন টেমপ্লেট তৈরি করতে পারেন।
                        </p>
                      </div>
                    );
                  }

                  return (
                    <>
                      <select
                        value={selectedTemplate || ''}
                        onChange={(e) => e.target.value && handleTemplateSelect(parseInt(e.target.value))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">-- টেমপ্লেট নির্বাচন করুন --</option>
                        {donationTemplates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.name} {template.category ? `(${template.category})` : ''}
                          </option>
                        ))}
                      </select>
                      {selectedTemplate && (
                        <p className="mt-2 text-xs text-green-600">
                          ✅ টেমপ্লেট লোড হয়েছে - variables automatically replace হবে
                        </p>
                      )}
                    </>
                  );
                })()}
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
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-800 font-medium mb-2">📝 ভেরিয়েবল ব্যবহার করুন (প্রতিটি দাতার জন্য আলাদা হবে):</p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{name}'}</code>
                    <span className="ml-2 text-gray-600">বা</span>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200 ml-1">{'{{donor_name}}'}</code>
                    <span className="ml-2 text-gray-600">- দাতার নাম</span>
                  </div>
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{amount}}'}</code>
                    <span className="ml-2 text-gray-600">- দানের পরিমাণ</span>
                  </div>
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{date}}'}</code>
                    <span className="ml-2 text-gray-600">- দানের তারিখ</span>
                  </div>
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{madrasa_name}}'}</code>
                    <span className="ml-2 text-gray-600">- মাদরাসার নাম</span>
                  </div>
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{receipt_no}}'}</code>
                    <span className="ml-2 text-gray-600">- রসিদ নম্বর</span>
                  </div>
                  <div>
                    <code className="bg-white px-2 py-1 rounded border border-blue-200">{'{{phone}}'}</code>
                    <span className="ml-2 text-gray-600">- ফোন নম্বর</span>
                  </div>
                </div>
                <p className="text-xs text-blue-700 mt-2">
                  💡 টেমপ্লেট select করলে automatically variables যুক্ত হবে
                </p>
              </div>

              {/* Message Preview */}
              {smsMessage.trim() && selectedDonors.length > 0 && (
                <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
                  <p className="text-sm font-medium text-green-800 mb-2">📱 প্রথম দাতার জন্য Preview:</p>
                  <div className="bg-white p-3 rounded border border-green-300">
                    <p className="text-sm text-gray-900 whitespace-pre-wrap">
                      {(() => {
                        const firstDonor = donors.find(d => selectedDonors.includes(d.id));
                        if (!firstDonor) return smsMessage;
                        
                        let preview = smsMessage;
                        // Replace all variable formats
                        preview = preview.replace(/\{\{donor_name\}\}/gi, firstDonor.name);
                        preview = preview.replace(/\{\{name\}\}/gi, firstDonor.name);
                        preview = preview.replace(/\{donor_name\}/gi, firstDonor.name);
                        preview = preview.replace(/\{name\}/gi, firstDonor.name);
                        preview = preview.replace(/\{\{amount\}\}/gi, firstDonor.donation_amount?.toString() || '0');
                        preview = preview.replace(/\{amount\}/gi, firstDonor.donation_amount?.toString() || '0');
                        preview = preview.replace(/\{\{donation_amount\}\}/gi, firstDonor.donation_amount?.toString() || '0');
                        preview = preview.replace(/\{donation_amount\}/gi, firstDonor.donation_amount?.toString() || '0');
                        preview = preview.replace(/\{\{date\}\}/gi, formatDate(firstDonor.donation_date));
                        preview = preview.replace(/\{date\}/gi, formatDate(firstDonor.donation_date));
                        preview = preview.replace(/\{\{donation_date\}\}/gi, formatDate(firstDonor.donation_date));
                        preview = preview.replace(/\{donation_date\}/gi, formatDate(firstDonor.donation_date));
                        preview = preview.replace(/\{\{madrasa_name\}\}/gi, user?.madrasa?.name || 'Default Madrasa');
                        preview = preview.replace(/\{madrasa_name\}/gi, user?.madrasa?.name || 'Default Madrasa');
                        preview = preview.replace(/\{\{madrasa\}\}/gi, user?.madrasa?.name || 'Default Madrasa');
                        preview = preview.replace(/\{madrasa\}/gi, user?.madrasa?.name || 'Default Madrasa');
                        preview = preview.replace(/\{\{phone\}\}/gi, firstDonor.phone || 'ফোন নেই');
                        preview = preview.replace(/\{phone\}/gi, firstDonor.phone || 'ফোন নেই');
                        preview = preview.replace(/\{\{receipt_no\}\}/gi, 'DR-' + firstDonor.id);
                        preview = preview.replace(/\{receipt_no\}/gi, 'DR-' + firstDonor.id);
                        preview = preview.replace(/\{\{receipt_number\}\}/gi, 'DR-' + firstDonor.id);
                        preview = preview.replace(/\{receipt_number\}/gi, 'DR-' + firstDonor.id);
                        preview = preview.replace(/\{\{payment_method\}\}/gi, 'ক্যাশ');
                        preview = preview.replace(/\{payment_method\}/gi, 'ক্যাশ');
                        
                        return preview;
                      })()}
                    </p>
                  </div>
                  <p className="text-xs text-green-700 mt-2">
                    ✅ প্রতিটি দাতার জন্য তাদের নিজস্ব তথ্য দিয়ে replace হবে
                  </p>
                </div>
              )}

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
    </div>
  );
}

