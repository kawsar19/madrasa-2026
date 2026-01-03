'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState('');
  const { login } = useAuth();

  // Demo accounts for different roles
  const demoAccounts = [
    { role: 'Super Admin', email: 'admin@hattazari.com', password: 'password' },
    { role: 'Madrasa Principal', email: 'principal@hattazari.com', password: 'password' },
    { role: 'Teacher 1', email: 'teacher@hattazari.com', password: 'password' },
    { role: 'Teacher 2', email: 'teacher1@hattazari.com', password: 'password' },
    { role: 'Teacher 3', email: 'teacher2@hattazari.com', password: 'password' },
    { role: 'Student 1', email: 'student1@hattazari.com', password: 'password' },
    { role: 'Student 2', email: 'student2@hattazari.com', password: 'password' },
    { role: 'Student 3', email: 'student3@hattazari.com', password: 'password' },
    { role: 'Employee 1', email: 'employee1@hattazari.com', password: 'password' },
    { role: 'Employee 2', email: 'employee2@hattazari.com', password: 'password' },
    { role: 'Employee 3', email: 'employee3@hattazari.com', password: 'password' }
  ];

  const handleAccountSelect = (account: typeof demoAccounts[0]) => {
    setEmail(account.email);
    setPassword(account.password);
    setSelectedAccount(account.role);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
    } catch (err) {
      console.error('Login error:', err);
      const errorMessage = err instanceof Error ? err.message : 'লগইন ব্যর্থ হয়েছে। আবার চেষ্টা করুন।';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 sm:space-y-8 p-6 sm:p-8 bg-white rounded-2xl shadow-xl">
        <div>
          <h2 className="mt-4 sm:mt-6 text-center text-2xl sm:text-3xl font-extrabold text-gray-900">
            Madrasa Management
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            লগইন করুন আপনার অ্যাকাউন্টে
          </p>
        </div>

        {/* Demo Account Selector */}
        <div className="mt-6">
          <label htmlFor="demo-account" className="block text-sm font-medium text-gray-700 mb-2">
            ডেমো অ্যাকাউন্ট নির্বাচন করুন
          </label>
          <select
            id="demo-account"
            value={selectedAccount}
            onChange={(e) => {
              const account = demoAccounts.find(acc => acc.role === e.target.value);
              if (account) handleAccountSelect(account);
            }}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-sm form-input"
          >
            <option value="">একটি অ্যাকাউন্ট নির্বাচন করুন</option>
            {demoAccounts.map((account) => (
              <option key={account.role} value={account.role}>
                {account.role}
              </option>
            ))}
          </select>
          
          {selectedAccount && (
            <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                <span className="font-medium">{selectedAccount}</span> অ্যাকাউন্ট নির্বাচিত হয়েছে
              </p>
              <p className="text-xs text-green-600 mt-1">
                Email এবং Password automatically fill হয়ে গেছে
              </p>
              <button
                type="button"
                onClick={() => {
                  const account = demoAccounts.find(acc => acc.role === selectedAccount);
                  if (account) {
                    setEmail(account.email);
                    setPassword(account.password);
                  }
                }}
                className="mt-2 w-full py-1 px-3 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
              >
                Quick Login
              </button>
            </div>
          )}
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="rounded-lg bg-red-50 border-2 border-red-200 p-4 animate-pulse">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-600" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3 flex-1">
                  <h3 className="text-sm font-bold text-red-900">
                    ত্রুটি ঘটেছে
                  </h3>
                  <p className="text-sm text-red-800 mt-1">
                    {error}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setError('')}
                  className="ml-3 flex-shrink-0 inline-flex text-red-600 hover:text-red-800 focus:outline-none"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          )}
          
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                ইমেইল
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError(''); // Clear error on input
                }}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm form-input"
                placeholder="your@email.com"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                পাসওয়ার্ড
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError(''); // Clear error on input
                }}
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm form-input"
                placeholder="••••••••"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? 'লগইন হচ্ছে...' : 'লগইন করুন'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

