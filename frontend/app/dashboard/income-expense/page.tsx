'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  PlusIcon,
  BanknotesIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  FolderIcon,
  CalendarIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
} from '@heroicons/react/24/outline';

interface Category {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

interface IncomeExpense {
  id: number;
  title: string;
  description?: string;
  amount: number;
  date: string;
  payment_method?: string;
  category: Category;
  receipt_number?: string;
  voucher_number?: string;
  vendor_name?: string;
}

interface Stats {
  total_income: number;
  total_expense: number;
  balance: number;
}

export default function IncomeExpensePage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'dashboard' | 'income' | 'expense' | 'categories'>('dashboard');
  const [loading, setLoading] = useState(true);
  
  // Stats
  const [stats, setStats] = useState<Stats>({ total_income: 0, total_expense: 0, balance: 0 });
  
  // Categories
  const [incomeCategories, setIncomeCategories] = useState<Category[]>([]);
  const [expenseCategories, setExpenseCategories] = useState<Category[]>([]);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [categoryType, setCategoryType] = useState<'income' | 'expense'>('income');
  const [categoryFormData, setCategoryFormData] = useState({ name: '', description: '' });
  
  // Incomes & Expenses
  const [incomes, setIncomes] = useState<IncomeExpense[]>([]);
  const [expenses, setExpenses] = useState<IncomeExpense[]>([]);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<number | ''>('');
  
  // Income Form
  const [incomeFormData, setIncomeFormData] = useState({
    title: '',
    description: '',
    amount: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0],
    payment_method: '',
    receipt_number: ''
  });
  
  // Expense Form
  const [expenseFormData, setExpenseFormData] = useState({
    title: '',
    description: '',
    amount: '',
    category_id: '',
    date: new Date().toISOString().split('T')[0],
    payment_method: '',
    voucher_number: '',
    vendor_name: ''
  });

  // Fetch data on mount
  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const headers = { 'Authorization': `Bearer ${token}` };
      
      const [statsRes, incomeCatRes, expenseCatRes, incomesRes, expensesRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/stats`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/income-categories`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/expense-categories`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/incomes?limit=50`, { headers }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/expenses?limit=50`, { headers })
      ]);

      const statsData = await statsRes.json();
      const incomeCatData = await incomeCatRes.json();
      const expenseCatData = await expenseCatRes.json();
      const incomesData = await incomesRes.json();
      const expensesData = await expensesRes.json();

      if (statsData.success) setStats(statsData.data);
      if (incomeCatData.success) setIncomeCategories(incomeCatData.data);
      if (expenseCatData.success) setExpenseCategories(expenseCatData.data);
      if (incomesData.success) setIncomes(incomesData.data);
      if (expensesData.success) setExpenses(expensesData.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('ডেটা লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateCategory = async () => {
    try {
      const token = localStorage.getItem('token');
      const endpoint = categoryType === 'income' 
        ? 'income-categories' 
        : 'expense-categories';
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/${endpoint}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(categoryFormData)
      });

      const data = await response.json();
      if (data.success) {
        alert('ক্যাটেগরি সফলভাবে তৈরি হয়েছে!');
        setShowCategoryModal(false);
        setCategoryFormData({ name: '', description: '' });
        fetchAllData();
      } else {
        alert(data.message || 'ক্যাটেগরি তৈরি করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error creating category:', error);
      alert('ক্যাটেগরি তৈরি করতে সমস্যা হয়েছে');
    }
  };

  const handleCreateIncome = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/incomes`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(incomeFormData)
      });

      const data = await response.json();
      if (data.success) {
        alert('আয় সফলভাবে যুক্ত হয়েছে!');
        setShowIncomeModal(false);
        setIncomeFormData({
          title: '',
          description: '',
          amount: '',
          category_id: '',
          date: new Date().toISOString().split('T')[0],
          payment_method: '',
          receipt_number: ''
        });
        fetchAllData();
      } else {
        alert(data.message || 'আয় যুক্ত করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error creating income:', error);
      alert('আয় যুক্ত করতে সমস্যা হয়েছে');
    }
  };

  const handleCreateExpense = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/income-expense/expenses`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(expenseFormData)
      });

      const data = await response.json();
      if (data.success) {
        alert('ব্যয় সফলভাবে যুক্ত হয়েছে!');
        setShowExpenseModal(false);
        setExpenseFormData({
          title: '',
          description: '',
          amount: '',
          category_id: '',
          date: new Date().toISOString().split('T')[0],
          payment_method: '',
          voucher_number: '',
          vendor_name: ''
        });
        fetchAllData();
      } else {
        alert(data.message || 'ব্যয় যুক্ত করতে সমস্যা হয়েছে');
      }
    } catch (error) {
      console.error('Error creating expense:', error);
      alert('ব্যয় যুক্ত করতে সমস্যা হয়েছে');
    }
  };

  const filteredIncomes = selectedCategory 
    ? incomes.filter(i => i.category.id === selectedCategory)
    : incomes;

  const filteredExpenses = selectedCategory 
    ? expenses.filter(e => e.category.id === selectedCategory)
    : expenses;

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
          <h1 className="text-3xl font-bold text-gray-900">আয়-ব্যয় ব্যবস্থাপনা</h1>
          <p className="text-gray-600 mt-2">মাদরাসার আয়-ব্যয় হিসাব দেখুন এবং পরিচালনা করুন</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`${
              activeTab === 'dashboard'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <ChartBarIcon className="h-5 w-5 mr-2" />
            ড্যাশবোর্ড
          </button>
          <button
            onClick={() => setActiveTab('income')}
            className={`${
              activeTab === 'income'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <BanknotesIcon className="h-5 w-5 mr-2" />
            আয়
          </button>
          <button
            onClick={() => setActiveTab('expense')}
            className={`${
              activeTab === 'expense'
                ? 'border-red-500 text-red-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <CurrencyDollarIcon className="h-5 w-5 mr-2" />
            ব্যয়
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`${
              activeTab === 'categories'
                ? 'border-indigo-500 text-indigo-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center`}
          >
            <FolderIcon className="h-5 w-5 mr-2" />
            ক্যাটেগরি
          </button>
        </nav>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow border border-green-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600">মোট আয়</p>
                  <p className="text-3xl font-bold text-green-900 mt-2">
                    ৳{stats.total_income.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-green-500 rounded-lg">
                  <BanknotesIcon className="h-8 w-8 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg shadow border border-red-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600">মোট ব্যয়</p>
                  <p className="text-3xl font-bold text-red-900 mt-2">
                    ৳{stats.total_expense.toLocaleString()}
                  </p>
                </div>
                <div className="p-3 bg-red-500 rounded-lg">
                  <CurrencyDollarIcon className="h-8 w-8 text-white" />
                </div>
              </div>
            </div>

            <div className={`bg-gradient-to-br ${stats.balance >= 0 ? 'from-blue-50 to-blue-100' : 'from-orange-50 to-orange-100'} p-6 rounded-lg shadow border ${stats.balance >= 0 ? 'border-blue-200' : 'border-orange-200'}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${stats.balance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                    ব্যালেন্স
                  </p>
                  <p className={`text-3xl font-bold ${stats.balance >= 0 ? 'text-blue-900' : 'text-orange-900'} mt-2`}>
                    ৳{stats.balance.toLocaleString()}
                  </p>
                </div>
                <div className={`p-3 ${stats.balance >= 0 ? 'bg-blue-500' : 'bg-orange-500'} rounded-lg`}>
                  <ChartBarIcon className="h-8 w-8 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Recent Incomes */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">সাম্প্রতিক আয়</h3>
              <div className="space-y-3">
                {incomes.slice(0, 5).map((income) => (
                  <div key={income.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <p className="font-medium text-gray-900">{income.title}</p>
                      <p className="text-sm text-gray-500">{income.category.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">৳{parseFloat(income.amount as any).toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{new Date(income.date).toLocaleDateString('bn-BD')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Expenses */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">সাম্প্রতিক ব্যয়</h3>
              <div className="space-y-3">
                {expenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex justify-between items-center border-b pb-2">
                    <div>
                      <p className="font-medium text-gray-900">{expense.title}</p>
                      <p className="text-sm text-gray-500">{expense.category.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-red-600">৳{parseFloat(expense.amount as any).toLocaleString()}</p>
                      <p className="text-xs text-gray-500">{new Date(expense.date).toLocaleDateString('bn-BD')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Income Tab */}
      {activeTab === 'income' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value === '' ? '' : parseInt(e.target.value))}
                className="border border-gray-300 rounded-lg px-4 py-2"
              >
                <option value="">সব ক্যাটেগরি</option>
                {incomeCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowIncomeModal(true)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>নতুন আয়</span>
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">শিরোনাম</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ক্যাটেগরি</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">পরিমাণ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">তারিখ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">রসিদ নং</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredIncomes.map((income) => (
                  <tr key={income.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{income.title}</div>
                      {income.description && (
                        <div className="text-sm text-gray-500">{income.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                        {income.category.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                      ৳{parseFloat(income.amount as any).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(income.date).toLocaleDateString('bn-BD')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {income.receipt_number || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Expense Tab */}
      {activeTab === 'expense' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value === '' ? '' : parseInt(e.target.value))}
                className="border border-gray-300 rounded-lg px-4 py-2"
              >
                <option value="">সব ক্যাটেগরি</option>
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setShowExpenseModal(true)}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>নতুন ব্যয়</span>
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">শিরোনাম</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ক্যাটেগরি</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">পরিমাণ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">তারিখ</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">বিক্রেতা</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredExpenses.map((expense) => (
                  <tr key={expense.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{expense.title}</div>
                      {expense.description && (
                        <div className="text-sm text-gray-500">{expense.description}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                        {expense.category.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-red-600">
                      ৳{parseFloat(expense.amount as any).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(expense.date).toLocaleDateString('bn-BD')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {expense.vendor_name || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button
              onClick={() => {
                setShowCategoryModal(true);
                setCategoryType('income');
              }}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 mr-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>আয়ের ক্যাটেগরি</span>
            </button>
            <button
              onClick={() => {
                setShowCategoryModal(true);
                setCategoryType('expense');
              }}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2"
            >
              <PlusIcon className="h-5 w-5" />
              <span>ব্যয়ের ক্যাটেগরি</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Income Categories */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <BanknotesIcon className="h-6 w-6 mr-2 text-green-600" />
                আয়ের ক্যাটেগরি
              </h3>
              <div className="space-y-2">
                {incomeCategories.map((category) => (
                  <div key={category.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-gray-900">{category.name}</p>
                      {category.description && (
                        <p className="text-sm text-gray-500">{category.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Expense Categories */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CurrencyDollarIcon className="h-6 w-6 mr-2 text-red-600" />
                ব্যয়ের ক্যাটেগরি
              </h3>
              <div className="space-y-2">
                {expenseCategories.map((category) => (
                  <div key={category.id} className="flex justify-between items-center p-3 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-gray-900">{category.name}</p>
                      {category.description && (
                        <p className="text-sm text-gray-500">{category.description}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {showCategoryModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                {categoryType === 'income' ? 'আয়ের ক্যাটেগরি যুক্ত করুন' : 'ব্যয়ের ক্যাটেগরি যুক্ত করুন'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">নাম *</label>
                  <input
                    type="text"
                    value={categoryFormData.name}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="যেমন: ছাত্র বেতন, বিদ্যুৎ বিল ইত্যাদি"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">বিবরণ</label>
                  <textarea
                    value={categoryFormData.description}
                    onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowCategoryModal(false);
                    setCategoryFormData({ name: '', description: '' });
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleCreateCategory}
                  className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                    categoryType === 'income' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'
                  }`}
                >
                  সংরক্ষণ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Income Modal */}
      {showIncomeModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">নতুন আয় যুক্ত করুন</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">শিরোনাম *</label>
                  <input
                    type="text"
                    value={incomeFormData.title}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, title: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">ক্যাটেগরি *</label>
                  <select
                    value={incomeFormData.category_id}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, category_id: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="">নির্বাচন করুন</option>
                    {incomeCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">পরিমাণ *</label>
                  <input
                    type="number"
                    value={incomeFormData.amount}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, amount: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">তারিখ *</label>
                  <input
                    type="date"
                    value={incomeFormData.date}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, date: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">পেমেন্ট পদ্ধতি</label>
                  <input
                    type="text"
                    value={incomeFormData.payment_method}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, payment_method: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="নগদ, ব্যাংক, বিকাশ ইত্যাদি"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">রসিদ নম্বর</label>
                  <input
                    type="text"
                    value={incomeFormData.receipt_number}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, receipt_number: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">বিবরণ</label>
                  <textarea
                    value={incomeFormData.description}
                    onChange={(e) => setIncomeFormData({ ...incomeFormData, description: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowIncomeModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleCreateIncome}
                  className="px-4 py-2 bg-green-600 text-white rounded-md text-sm font-medium hover:bg-green-700"
                >
                  সংরক্ষণ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">নতুন ব্যয় যুক্ত করুন</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">শিরোনাম *</label>
                  <input
                    type="text"
                    value={expenseFormData.title}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, title: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">ক্যাটেগরি *</label>
                  <select
                    value={expenseFormData.category_id}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, category_id: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="">নির্বাচন করুন</option>
                    {expenseCategories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">পরিমাণ *</label>
                  <input
                    type="number"
                    value={expenseFormData.amount}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, amount: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">তারিখ *</label>
                  <input
                    type="date"
                    value={expenseFormData.date}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, date: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">পেমেন্ট পদ্ধতি</label>
                  <input
                    type="text"
                    value={expenseFormData.payment_method}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, payment_method: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    placeholder="নগদ, ব্যাংক, চেক ইত্যাদি"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">ভাউচার নম্বর</label>
                  <input
                    type="text"
                    value={expenseFormData.voucher_number}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, voucher_number: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">বিক্রেতার নাম</label>
                  <input
                    type="text"
                    value={expenseFormData.vendor_name}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, vendor_name: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">বিবরণ</label>
                  <textarea
                    value={expenseFormData.description}
                    onChange={(e) => setExpenseFormData({ ...expenseFormData, description: e.target.value })}
                    className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={() => setShowExpenseModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  বাতিল
                </button>
                <button
                  onClick={handleCreateExpense}
                  className="px-4 py-2 bg-red-600 text-white rounded-md text-sm font-medium hover:bg-red-700"
                >
                  সংরক্ষণ
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

