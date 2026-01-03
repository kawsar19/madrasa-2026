'use client';

import { useEffect, useState } from 'react';
import { employeeAPI } from '@/lib/api';
import { PlusIcon, PencilIcon, TrashIcon, UserIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';

interface Employee {
  id: number;
  name: string;
  email?: string;
  phone: string;
  age?: number;
  address?: string;
  designation?: string;
  joining_date?: string;
  salary?: number;
  profile_picture?: string;
  is_active: boolean;
  created_at: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    age: '',
    address: '',
    designation: '',
    joining_date: new Date().toISOString().split('T')[0],
    salary: '',
    password: '',
  });

  useEffect(() => {
    fetchEmployees();
  }, [searchTerm]);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await employeeAPI.getAll({ search: searchTerm || undefined });
      setEmployees(response.data.data || []);
    } catch (error) {
      console.error('Error fetching employees:', error);
      alert('কর্মচারীদের তথ্য লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const data = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : undefined,
        salary: formData.salary ? parseFloat(formData.salary) : undefined,
      };

      if (editingEmployee) {
        await employeeAPI.update(editingEmployee.id, data);
        alert('✅ কর্মচারীর তথ্য আপডেট হয়েছে!');
      } else {
        await employeeAPI.create(data);
        alert('✅ নতুন কর্মচারী যোগ করা হয়েছে!');
      }

      setShowModal(false);
      resetForm();
      fetchEmployees();
    } catch (error: any) {
      console.error('Error saving employee:', error);
      alert(error.response?.data?.error || 'কর্মচারীর তথ্য সংরক্ষণ করতে সমস্যা হয়েছে');
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name,
      email: employee.email || '',
      phone: employee.phone,
      age: employee.age?.toString() || '',
      address: employee.address || '',
      designation: employee.designation || '',
      joining_date: employee.joining_date ? new Date(employee.joining_date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      salary: employee.salary?.toString() || '',
      password: '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('আপনি কি এই কর্মচারীকে মুছে ফেলতে চান?')) return;

    try {
      await employeeAPI.delete(id);
      alert('✅ কর্মচারী মুছে ফেলা হয়েছে');
      fetchEmployees();
    } catch (error) {
      console.error('Error deleting employee:', error);
      alert('কর্মচারী মুছতে সমস্যা হয়েছে');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      age: '',
      address: '',
      designation: '',
      joining_date: new Date().toISOString().split('T')[0],
      salary: '',
      password: '',
    });
    setEditingEmployee(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('bn-BD');
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">কর্মচারী ব্যবস্থাপনা</h1>
          <p className="text-gray-600 mt-1">মাদরাসার কর্মচারীদের তথ্য পরিচালনা করুন</p>
        </div>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 bg-gradient-to-r from-green-600 to-teal-600 text-white font-bold px-6 py-3 rounded-lg hover:from-green-700 hover:to-teal-700 transition-all shadow-lg"
        >
          <PlusIcon className="w-5 h-5" />
          নতুন কর্মচারী যোগ করুন
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="নাম, ফোন বা ইমেইল দিয়ে খুঁজুন..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
          />
        </div>
      </div>

      {/* Employees Table */}
      {loading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      ) : employees.length === 0 ? (
        <div className="bg-white rounded-xl shadow-md p-12 text-center">
          <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <p className="text-xl text-gray-600">কোন কর্মচারী পাওয়া যায়নি</p>
          <button
            onClick={() => setShowModal(true)}
            className="mt-4 text-green-600 hover:text-green-700 font-medium"
          >
            প্রথম কর্মচারী যোগ করুন
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gradient-to-r from-green-600 to-teal-600 text-white">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">নাম</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">পদবী</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">ফোন</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">ইমেইল</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">যোগদানের তারিখ</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">বেতন</th>
                <th className="px-6 py-4 text-left text-sm font-bold uppercase">স্ট্যাটাস</th>
                <th className="px-6 py-4 text-center text-sm font-bold uppercase">অ্যাকশন</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {employees.map((employee) => (
                <tr key={employee.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      {employee.profile_picture ? (
                        <img 
                          src={employee.profile_picture} 
                          alt={employee.name}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <UserIcon className="w-6 h-6 text-green-600" />
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-gray-900">{employee.name}</div>
                        {employee.age && <div className="text-sm text-gray-500">বয়স: {employee.age}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-900">{employee.designation || '-'}</td>
                  <td className="px-6 py-4 text-gray-900">{employee.phone}</td>
                  <td className="px-6 py-4 text-gray-600">{employee.email || '-'}</td>
                  <td className="px-6 py-4 text-gray-600">
                    {employee.joining_date ? formatDate(employee.joining_date) : '-'}
                  </td>
                  <td className="px-6 py-4 text-gray-900 font-semibold">
                    {employee.salary ? `৳${employee.salary.toLocaleString('bn-BD')}` : '-'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      employee.is_active 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-red-100 text-red-700'
                    }`}>
                      {employee.is_active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(employee)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="সম্পাদনা"
                      >
                        <PencilIcon className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(employee.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="মুছে ফেলুন"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full my-8">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingEmployee ? 'কর্মচারীর তথ্য সম্পাদনা' : 'নতুন কর্মচারী যোগ করুন'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                {/* Name */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">নাম *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="আবদুল করিম"
                    required
                  />
                </div>

                {/* Phone */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">ফোন *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="01711111111"
                    required
                  />
                </div>

                {/* Email */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">ইমেইল</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="email@example.com"
                  />
                </div>

                {/* Age */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">বয়স</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="30"
                  />
                </div>

                {/* Designation */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">পদবী</label>
                  <input
                    type="text"
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="পরিচ্ছন্নতা কর্মী / অফিস সহায়ক / রাঁধুনি"
                  />
                </div>

                {/* Joining Date */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">যোগদানের তারিখ</label>
                  <input
                    type="date"
                    value={formData.joining_date}
                    onChange={(e) => setFormData({ ...formData, joining_date: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  />
                </div>

                {/* Salary */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">বেতন (টাকা)</label>
                  <input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="10000"
                  />
                </div>

                {/* Password */}
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    পাসওয়ার্ড {editingEmployee ? '(খালি রাখলে পরিবর্তন হবে না)' : '(খালি রাখলে ফোন নম্বর হবে)'}
                  </label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {/* Address */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-2">ঠিকানা</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 resize-none"
                  placeholder="গ্রাম/ওয়ার্ড, উপজেলা, জেলা"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-green-600 text-white font-bold py-3 px-6 rounded-lg hover:bg-green-700 transition-colors"
                >
                  {editingEmployee ? '✓ আপডেট করুন' : '✓ যোগ করুন'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="bg-gray-200 text-gray-700 font-bold py-3 px-6 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  বাতিল
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

